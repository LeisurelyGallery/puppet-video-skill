#!/usr/bin/env python3
"""Shadow-puppet video studio. Turns a story.json into a finished video on any PC, no graphics card needed.

  python studio.py setup                 download the voice model and check everything works (once)
  python studio.py check   story.json    look for mistakes in the story file (instant)
  python studio.py preview story.json    contact sheet: the middle of every shot (under a minute, no sound)
  python studio.py frame   story.json 4 7.5     full-size stills at 4 s and 7.5 s
  python studio.py render  story.json    make the video, captions file and cover
  python studio.py puppets [name ...]    picture of the puppets in puppets.json
"""
import base64, difflib, hashlib, json, os, re, subprocess, sys, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MODELS, OUT, WEB = ROOT / "models", ROOT / "out", ROOT / "web"
FPS, SR = 24, 48000
MODEL_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
MODEL_FILES = {"kokoro-v1.0.onnx": 325532387, "voices-v1.0.bin": 28214398}
POSES = ["stand", "kneel", "sit", "lotus", "bow", "stride", "fall"]
ARMS = ["rest", "talk", "point", "raise", "pray", "bless", "reach", "hold", "hips", "cry", "strike", "windup", "aim", "flute"]
ITEMS = ["mace", "trident", "spear", "staff", "sword", "bow", "lotus", "book", "pot", "torch", "drum", "conch", "discus", "flute", "noose"]
PROPS = ["tree", "palm", "temple", "pillar", "door", "hut", "throne", "rock", "mountain", "linga", "altar", "sun", "moon", "cloud", "boat", "birds", "water", "fire"]
MOODS = ["day", "night", "dusk", "hell", "forest", "heaven", "storm"]
MUSIC = ["calm", "walk", "tense", "battle", "grand", "sad", "none"]
FX = ["flash", "lightning", "shake", "freeze", "rays", "rain", "thunder", "bell", "conch", "drum"]
ENTER = ["left", "right", "light", "rise", "drop"]
ACT_KEYS = {"who", "at", "enter", "exit", "x", "face", "pose", "arms", "hold", "hold2", "walk", "speed", "nod", "shake_head", "noose", "shoot", "beam", "seconds"}
SHOT_KEYS = {"say", "camera", "do", "fx", "props", "card", "pause", "seconds", "music", "voice_file", "note"}
SCENE_KEYS = {"mood", "music", "props", "cast", "shots", "note"}
LABELS = ["#ff8a5c", "#8fd0ff", "#ffb0a0", "#b9e08a", "#e0b0ff", "#ffd98a", "#8fe6d6"]


class StoryError(Exception):
    pass


def ffmpeg():
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def near(word, options):
    m = difflib.get_close_matches(str(word), list(options), 1, 0.6)
    return f' Did you mean "{m[0]}"?' if m else ""


# ------------------------------------------------------------------ story -> film
def load_story(path):
    text = Path(path).read_text(encoding="utf-8-sig").strip()
    fence = re.search(r"```(?:json)?\s*(\{.*\})\s*```", text, re.S)  # tolerate a pasted chat answer
    try:
        return json.loads(fence.group(1) if fence else text)
    except json.JSONDecodeError as e:
        raise StoryError(f"{path} is not valid JSON: {e.msg} at line {e.lineno}, column {e.colno}. "
                         "Common causes: a missing comma, a comma after the last item, or curly quotes.")


class Compiler:
    """Checks a story and turns it into timed instructions for the renderer."""

    def __init__(self, story, lengths=None):
        self.s, self.len, self.err, self.warn = story, lengths, [], []
        self.wide = story.get("format", "vertical") == "wide"
        self.W, self.H, self.GY, self.BASE = (1920, 1080, 880, .72) if self.wide else (1080, 1920, 1330, .74)
        self.lib = json.loads((ROOT / "puppets.json").read_text(encoding="utf-8"))
        self.sfx, self.cast, self.seen = [], {}, set()

    def bad(self, where, msg):
        self.err.append(f"{where}: {msg}")

    def pick(self, where, what, v, options):
        if v not in options:
            self.bad(where, f'{what} "{v}" does not exist.{near(v, options)} Choose from: {", ".join(map(str, options))}')
            return next(iter(options))
        return v

    def num(self, where, what, v, default):
        if isinstance(v, bool) or not isinstance(v, (int, float, type(None))):
            self.bad(where, f"{what} must be a number, not {json.dumps(v)}")
            return default
        return default if v is None else v

    def px(self, where, v, default=50):
        v = self.num(where, "x", v, default)
        if not -30 <= v <= 130:
            self.bad(where, f"x is a percentage of the stage width (0 = left, 100 = right), but got {v}")
        return v * self.W / 100

    def make_cast(self):
        cast = self.s.get("cast")
        if not isinstance(cast, dict) or not cast:
            self.bad("cast", 'needs at least one character, for example {"hero": {"puppet": "boy", "name": "Nachiketa"}}')
            cast = {}
        for i, (cid, c) in enumerate(cast.items()):
            where = f"cast.{cid}"
            if isinstance(c, str):
                c = {"puppet": c}
            r = c.get("puppet", cid)
            if isinstance(r, str):
                r = dict(self.lib[self.pick(where, "puppet", r, [k for k in self.lib if k[0] != "_"])])
            else:
                r = dict(self.lib.get(r.get("base"), {}), **r) if r.get("base") else dict(r)
            for k in ("size", "hold", "hold2", "mount", "voice", "speed", "pitch", "echo"):
                if k in c:
                    r[k] = c[k]
            for k in ("hold", "hold2"):
                if r.get(k):
                    self.pick(where, k, r[k], ITEMS)
            mount = r.pop("mount", None)
            if mount:
                mount = {"animal": self.pick(where, "mount", mount, ["buffalo", "bull", "horse", "deer", "lion", "elephant"])}
            self.cast[cid] = dict(puppet=r, mount=mount, name=c.get("name", cid.replace("_", " ").title()),
                                  color=c.get("color", LABELS[i % len(LABELS)]), size=self.num(where, "size", r.get("size"), 1),
                                  voice=r.get("voice", "am_michael"), speed=r.get("speed", .92), pitch=r.get("pitch", 1), echo=r.get("echo", False))
        n = self.s.get("narrator", {})
        self.cast["narrator"] = dict(puppet=None, name="", color="#ffffff", voice=n.get("voice", "af_heart"),
                                     speed=n.get("speed", .95), pitch=n.get("pitch", 1), echo=False)

    def lines(self):
        """All spoken lines in order: [(speaker, text, own recording or None)]."""
        out = []
        for i, sc in enumerate(self.s.get("scenes") or []):
            for j, sh in enumerate(sc.get("shots") or []):
                say = sh.get("say")
                if not say:
                    continue
                where = f"scene {i+1}, shot {j+1}"
                if isinstance(say, list) and len(say) == 2:
                    who, text = say
                elif isinstance(say, str) and ":" in say:
                    who, text = say.split(":", 1)
                else:
                    self.bad(where, 'write "say" as "speaker: words", for example "narrator: Once there was a king."')
                    continue
                who = who.strip()
                if who not in self.cast:
                    self.bad(where, f'speaker "{who}" is not in the cast.{near(who, self.cast)}')
                    who = "narrator"
                if len(text.split()) > 26:
                    self.warn.append(f"{where}: this line is {len(text.split())} words. Split it over two shots so the picture changes.")
                out.append((i, j, who, text.strip(), sh.get("voice_file")))
        return out

    def compile(self):
        self.make_cast()
        lines = {(i, j): (who, text) for i, j, who, text, _ in self.lines()}
        scenes, shots, t = [], [], 0.0
        if not self.s.get("scenes"):
            self.bad("scenes", "the story needs at least one scene")
        n_line = 0
        for i, sc in enumerate(self.s.get("scenes") or []):
            w = f"scene {i+1}"
            self.unknown(w, sc, SCENE_KEYS)
            S = dict(t0=t, mood=self.pick(w, "mood", sc.get("mood", "day"), MOODS), props=[], actors={}, order=[], fx=[], links=[])
            for p in sc.get("props") or []:
                p = {"kind": p} if isinstance(p, str) else dict(p)
                kind = self.pick(w, "prop", p.get("kind"), PROPS)
                sky = {"sun": 20, "moon": 20, "cloud": 22, "birds": 26}.get(kind)
                y = p.get("y", sky)
                S["props"].append(dict(kind=kind, id=p.get("id", kind), x=self.px(f"{w}, {kind}", p.get("x")), size=self.num(w, "size", p.get("size"), 1) * (.86 if not self.wide else .84),
                                       front=bool(p.get("front", kind == "water")), flip=bool(p.get("flip")), y=None if y is None else y / 100 * self.H))
            state = {}
            self.spots = {c.get("who"): self.px(w, c.get("x")) for c in sc.get("cast") or [] if isinstance(c, dict)}
            for c in sc.get("cast") or []:
                c = {"who": c} if isinstance(c, str) else c
                a = self.actor(S, state, w, c.get("who"), t, c)
                if a:
                    a["vis"].append(dict(t=t - 9, d=0, how="cut", **{"in": True}))
                    state[c["who"]]["on"] = True
            if not sc.get("shots"):
                self.bad(w, "needs at least one shot")
            for j, sh in enumerate(sc.get("shots") or []):
                w = f"scene {i+1}, shot {j+1}"
                self.unknown(w, sh, SHOT_KEYS)
                pre = self.num(w, "pause", sh.get("pause"), .55 if not shots else .3)
                who, text = lines.get((i, j), (None, ""))
                L = 0
                if text:
                    L = self.len[n_line][0] if self.len else max(.8, len(text.split()) / 2.55 + .25)
                    env = self.len[n_line][1] if self.len else []
                    n_line += 1
                end = pre + L + .35 if text else 1.6
                for d in sh.get("do") or []:
                    end = max(end, self.action(S, state, f"{w}, do", d, t))
                for e in sh.get("fx") or []:
                    e = {"fx": e} if isinstance(e, str) else dict(e)
                    e["fx"] = self.pick(w, "fx", e.get("fx"), FX)
                    at = t + self.num(w, "at", e.get("at"), 0)
                    dur = self.num(w, "seconds", e.get("seconds"), {"freeze": 2.5, "shake": 1}.get(e["fx"], 1))
                    S["fx"].append(dict(fx=e["fx"], t=at, d=dur, on=self.target(w, S, e.get("on")) if e["fx"] == "rays" else None))
                    self.sound(at, e["fx"], dur)
                    if e["fx"] in ("freeze", "shake"):
                        end = max(end, at - t + dur)
                for p in sh.get("props") or []:
                    tgt = next((q for q in S["props"] if q["id"] == p.get("id")), None)
                    do = self.pick(w, "prop action", p.get("do"), ["show", "hide", "break"])
                    if not tgt:
                        self.bad(w, f'there is no prop called "{p.get("id")}" in this scene.{near(p.get("id"), [q["id"] for q in S["props"]])}')
                        continue
                    at = t + self.num(w, "at", p.get("at"), 0)
                    tgt[{"show": "show", "hide": "hide", "break": "brk"}[do]] = at
                    if do == "break":
                        self.sound(at, "crack")
                        end = max(end, at - t + 1.7)
                end = max(end, self.num(w, "seconds", sh.get("seconds"), 0))
                D = round(end * FPS) / FPS
                card = sh.get("card")
                shot = dict(t0=t, D=D, who=who if text else None, camera=self.camera(w, S, sh.get("camera", "wide")),
                            card=[card] if isinstance(card, str) else card, cues=[], label="", color="#fff",
                            music=self.pick(w, "music", sh.get("music", sc.get("music", "calm")), MUSIC), say0=0, say1=0, env=[])
                if text:
                    shot.update(say0=t + pre, say1=t + pre + L, env=env, label=self.cast[who]["name"] and self.cast[who]["name"] + ":",
                                color=self.cast[who]["color"], cues=captions(text, t + pre, L, env, 44 if self.wide else 25), text=text)
                    if who != "narrator" and not state.get(who, {}).get("on"):
                        self.warn.append(f'{w}: "{who}" speaks but is not on stage. That works as an off-stage voice.')
                self.crowding(w, S, state)
                shots.append(shot)
                t += D
            S["t1"] = t
            for a in S["actors"].values():
                for k in ("face", "pose", "arms", "hold", "hold2", "moves", "vis"):
                    a[k].sort(key=lambda q: q["t"])
            scenes.append(S)
        if self.err:
            raise StoryError("\n".join("- " + e for e in self.err))
        if t > 180 and not self.wide:
            self.warn.append(f"The video runs about {t:.0f} seconds. YouTube Shorts allows up to 3 minutes.")
        return dict(W=self.W, H=self.H, GY=self.GY, BASE=self.BASE, fps=FPS, total=t, cast=self.cast, scenes=scenes, shots=shots, sfx=sorted(self.sfx, key=lambda q: q["t"]))

    def crowding(self, w, S, state):
        """Warns when puppets end a shot on top of each other or half off the stage."""
        spans = []
        for who, st in state.items():
            if not st["on"]:
                continue
            c, k = self.cast[who], self.BASE * S["actors"][who]["size"]
            beast = (c["mount"] or c["puppet"]).get("animal")
            k *= {"deer": .62, "lion": .8, "elephant": 1.12}.get(beast, 1) if beast else 1
            front, back = (500 * k, 300 * k) if beast else (125 * k, 125 * k)
            face = S["actors"][who]["face"][-1]["v"]
            spans.append((st["x"] - (back if face > 0 else front), st["x"] + (front if face > 0 else back), who))
        spans.sort()
        for a, b in zip(spans, spans[1:]):
            if a[1] - b[0] > 45:
                key = (id(S), a[2], b[2])
                if key not in self.seen:
                    self.seen.add(key)
                    self.warn.append(f'{w}: "{a[2]}" and "{b[2]}" overlap. Move them about {(a[1] - b[0]) / self.W * 100:.0f} further apart in x, unless they should touch.')
        for lo, hi, who in spans:
            out = max(-lo, hi - self.W)
            if out > .3 * (hi - lo) and (id(S), who) not in self.seen:
                self.seen.add((id(S), who))
                self.warn.append(f'{w}: "{who}" is partly outside the picture. Bring x about {out / self.W * 100:.0f} towards the middle.')

    def unknown(self, where, d, keys):
        for k in d:
            if k not in keys:
                self.bad(where, f'"{k}" is not a setting I know.{near(k, keys)}')

    def sound(self, t, kind, d=0.0):
        self.sfx.append(dict(t=t, kind=kind, d=d))

    def target(self, w, S, who):
        ids = list(S["actors"]) + [p["id"] for p in S["props"]]
        if who is not None and who not in ids:
            self.bad(w, f'"{who}" is not in this scene.{near(who, ids)}')
        return who

    def camera(self, w, S, c):
        kind, _, on = str(c).partition(" ")
        kind = self.pick(w, "camera", kind, ["wide", "close", "medium"])
        on = [x.strip() for x in on.split(",") if x.strip()]
        for o in on:
            self.target(w, S, o)
        if kind != "wide" and not on:
            self.bad(w, f'camera "{kind}" needs a name, for example "{kind} {next(iter(S["actors"]), "hero")}"')
        return dict(kind=kind, on=on)

    def actor(self, S, state, w, who, t, c):
        if who not in self.cast or who == "narrator":
            self.bad(w, f'"{who}" is not a puppet in the cast.{near(who, self.cast)}')
            return None
        if who in S["actors"]:
            return S["actors"][who]
        r = self.cast[who]
        x = self.px(f"{w}, {who}", c.get("x"))
        face = c.get("face") or ("left" if x > self.W / 2 else "right")
        for k, opt in (("pose", POSES), ("arms", ARMS)):
            if c.get(k):
                self.pick(f"{w}, {who}", k, c[k], opt)
        for k in ("hold", "hold2"):
            if c.get(k):
                self.pick(f"{w}, {who}", k, c[k], ITEMS)
        S["actors"][who] = dict(id=who, x0=x, size=self.num(w, "size", c.get("size"), 1) * r["size"], seed=len(state) * 1.7, moves=[], vis=[],
                                face=[dict(t=t, v=self.facing(w, S, state, face, x))], pose=[dict(t=t, v=c.get("pose", "stand"))],
                                arms=[dict(t=t, v=c.get("arms", "flute" if (c.get("hold") or r["puppet"].get("hold")) == "flute" else "rest"))], hold=[dict(t=t, v=c.get("hold", r["puppet"].get("hold")))],
                                hold2=[dict(t=t, v=c.get("hold2", r["puppet"].get("hold2")))])
        S["order"].append(who)
        state[who] = dict(x=x, on=False, pose=c.get("pose", "stand"), free=t)
        return S["actors"][who]

    def facing(self, w, S, state, v, x):
        if v in ("left", "right"):
            return -1 if v == "left" else 1
        tx = state[v]["x"] if v in state else next((p["x"] for p in S["props"] if p["id"] == v), self.spots.get(v))
        if tx is None:
            self.bad(w, f'face must be "left", "right" or the name of someone on stage, not "{v}"')
            return 1
        return -1 if tx < x else 1

    def action(self, S, state, w, d, t0):
        """Adds one puppet action. Returns the second (from the shot's start) at which it is finished."""
        if not isinstance(d, dict):
            self.bad(w, f"each action must look like {{\"who\": \"hero\", \"walk\": 60}}, not {json.dumps(d)}")
            return 0
        self.unknown(w, d, ACT_KEYS)
        who = d.get("who")
        at = self.num(w, "at", d.get("at"), 0)
        t = t0 + at
        fresh = who not in S["actors"]
        a = self.actor(S, state, w, who, t, dict(d, x=d.get("x")))
        if not a:
            return 0
        st, w, end = state[who], f"{w} ({who})", at
        speed = self.W * .3 * self.num(w, "speed", d.get("speed"), 1) * (1.2 if self.cast[who]["mount"] or self.cast[who]["puppet"].get("animal") else 1)
        if not (fresh or st["on"] or "enter" in d):
            self.warn.append(f'{w}: is off stage here, so this action will not be seen. Add "enter".')
        if fresh and "enter" not in d:
            self.bad(w, 'is not on stage yet. Add them to the scene\'s "cast", or give this action an "enter".')

        def move(to, start):
            if abs(to - st["x"]) < 2:
                return start
            dur = self.num(w, "seconds", d.get("seconds"), None) or max(.35, abs(to - st["x"]) / speed)
            if "face" not in d:
                a["face"].append(dict(t=start, v=1 if to > st["x"] else -1))
            a["moves"].append(dict(t=start, d=dur, a=st["x"], b=to))
            self.sound(start, "walk", dur)
            st["x"] = to
            return start + dur

        margin = 24
        if "enter" in d:
            how = self.pick(w, "enter", d["enter"], ENTER)
            goal = self.px(w, d.get("x"), 50)
            if how in ("left", "right"):
                st["x"] = a["x0"] = (-margin if how == "left" else 100 + margin) * self.W / 100 if fresh else a["x0"]
                st["x"] = (-margin if how == "left" else 100 + margin) * self.W / 100
                if fresh:
                    a["face"][0]["v"] = 1 if how == "left" else -1
                a["vis"].append(dict(t=t, d=0, how="walk", **{"in": True}))
                end = max(end, move(goal, t) - t0)
            else:
                if not fresh:
                    a["moves"].append(dict(t=t, d=.01, a=st["x"], b=goal))
                st["x"] = goal
                dur = {"light": .9, "rise": 1.1, "drop": .8}[how]
                a["vis"].append(dict(t=t, d=dur, how=how, **{"in": True}))
                self.sound(t, how)
                end = max(end, at + dur)
            st["on"] = True
        if "walk" in d:
            tx = d["walk"]
            if isinstance(tx, str):  # walk to someone: stop just short of them
                self.target(w, S, tx)
                ox = state[tx]["x"] if tx in state else next((p["x"] for p in S["props"] if p["id"] == tx), st["x"])
                tx = ox + (1 if st["x"] > ox else -1) * self.W * (.1 if self.wide else .19)
            else:
                tx = self.px(w, tx)
            end = max(end, move(tx, t) - t0)
        if "face" in d:
            a["face"].append(dict(t=t, v=self.facing(w, S, state, d["face"], st["x"])))
        # poses and gestures start once a walk or entrance in the same action has finished
        go = t0 + end if ("walk" in d or d.get("enter") in ("left", "right")) and end > at else t
        if "pose" in d and not (fresh and "enter" in d and go == t):
            p = self.pick(w, "pose", d["pose"], POSES)
            if self.cast[who]["mount"] or self.cast[who]["puppet"].get("animal"):
                self.bad(w, "riders and animals cannot change pose; use arms, walk, or nod")
            if fresh:
                a["pose"][0]["v"] = "stand"
            a["pose"].append(dict(t=go, v=p))
            if p == "fall":
                self.sound(go + .72, "thud")
            end = max(end, go - t0 + (1.2 if p == "fall" else .4))
        if "arms" in d:
            if fresh:
                a["arms"][0]["v"] = "rest"
            v = self.pick(w, "arms", d["arms"], ARMS)
            a["arms"].append(dict(t=go, v=v))
            if v == "strike":  # a real blow: wind up, then swing
                a["arms"][-1] = dict(t=go, v="windup")
                a["arms"].append(dict(t=go + .32, v="strike", d=.12))
                self.sound(go + .4, "hit")
                end = max(end, go - t0 + .8)
        for k in ("hold", "hold2"):
            if k in d and not fresh:
                a[k].append(dict(t=go, v=self.pick(w, k, d[k], ITEMS) if d[k] else None))
        for k in ("nod", "shake_head"):
            if d.get(k):
                a.setdefault("nods", []).append(dict(t=go, no=k == "shake_head"))
                end = max(end, go - t0 + 1)
        for k in ("noose", "shoot", "beam"):
            if k in d:
                to = self.target(w, S, d[k])
                dur = self.num(w, "seconds", d.get("seconds"), {"noose": 999, "shoot": 1, "beam": 1.6}[k])
                a["arms"].append(dict(t=go, v="windup" if k == "noose" else "aim"))
                a["arms"].append(dict(t=go + .35, v="point" if k != "shoot" else "aim", d=.12))
                S["links"].append({"kind": k, "from": who, "to": to, "t": go + .35, "d": dur})
                if k == "noose":
                    a["hold"].append(dict(t=go + .35, v=None))
                self.sound(go + .35, k)
                end = max(end, go - t0 + min(dur, 1.4) + .35)
        if "exit" in d:
            how = self.pick(w, "exit", d["exit"], ENTER)
            if how in ("left", "right"):
                e = move((-margin if how == "left" else 100 + margin) * self.W / 100, t)
                a["vis"].append(dict(t=e, d=.01, how="walk", **{"in": False}))
                end = max(end, e - t0)
            else:
                a["vis"].append(dict(t=t, d=.9, how=how, **{"in": False}))
                self.sound(t, how)
                end = max(end, at + .9)
            st["on"] = False
            for q in S["links"]:  # a rope lets go when either end leaves the stage
                if who in (q["from"], q["to"]):
                    q["d"] = min(q["d"], t0 + end - q["t"])
        return end + (.6 if "enter" in d else .1)  # let an entrance land before the next shot


def captions(text, t0, length, env, width):
    """Splits a line into short captions and places the changes at quiet moments in the voice."""
    parts = []
    for piece in re.findall(r"[^,.;:!?\u2026\u2014]+[,.;:!?\u2026\u2014\"'\u201d]*\s*", text) or [text]:
        words, row = piece.split(), ""
        rows = max(1, -(-len(piece) // width))
        goal = len(piece) / rows
        for w in words:
            if row and (len(row) + 1 + len(w) > width or len(row) + len(w) / 2 > goal):
                parts.append(row)
                row = w
            else:
                row = (row + " " + w).strip()
        if parts and row and (len(parts[-1]) + 1 + len(row) <= width) and (len(row) < 9 or len(parts[-1]) < 9):
            parts[-1] += " " + row
        elif row:
            parts.append(row)
    total, c, cuts = sum(map(len, parts)), 0, [0.0]
    n = len(env)
    for p in parts[:-1]:
        c += len(p)
        m = c / total
        if n > 12:
            k0 = int(m * n)
            rng = [k for k in range(max(int(cuts[-1] * FPS) + 6, k0 - 14), min(n - 4, k0 + 14))]
            best = min(rng, key=lambda k: sum(env[k - 1:k + 2]) * 14 + abs(k - k0) * .55, default=k0)
            cuts.append(best / FPS)
        else:
            cuts.append(m * length)
    cuts.append(length + .3)
    return [[t0 + cuts[i] - .04, t0 + cuts[i + 1] - .04, p] for i, p in enumerate(parts)]


# ------------------------------------------------------------------ voices
def make_voices(comp, story_dir):
    """Speaks every line once (cached). Returns [(seconds, loudness per frame, wav path)]."""
    import numpy as np
    import soundfile as sf
    cache = OUT / "voice-cache"
    cache.mkdir(parents=True, exist_ok=True)
    fixes, kok, out = comp.s.get("say_as", {}), None, []
    for i, j, who, text, own in comp.lines():
        c = comp.cast[who]
        spoken = text
        for a, b in fixes.items():
            spoken = re.sub(rf"\b{re.escape(a)}\b", b, spoken)
        if own:
            src = story_dir / own
            if not src.exists():
                raise StoryError(f"scene {i+1}, shot {j+1}: the recording {own} was not found next to the story file.")
            key = "own" + own + str(src.stat().st_mtime)
        else:
            key = json.dumps([spoken, c["voice"], c["speed"], c["pitch"], c["echo"]])
        f = cache / (hashlib.sha1(key.encode()).hexdigest()[:16] + ".wav")
        if not f.exists():
            raw, p = cache / "raw.wav", 1
            if own:
                raw = src
            else:
                if kok is None:
                    if any(not (MODELS / m).exists() for m in MODEL_FILES):
                        raise StoryError("The voice model is missing. Run: python studio.py setup")
                    from kokoro_onnx import Kokoro
                    kok = Kokoro(str(MODELS / "kokoro-v1.0.onnx"), str(MODELS / "voices-v1.0.bin"))
                if c["voice"] not in kok.get_voices():
                    raise StoryError(f'voice "{c["voice"]}" does not exist.{near(c["voice"], kok.get_voices())} Voices: {", ".join(kok.get_voices())}')
                a, sr = kok.create(spoken, voice=c["voice"], speed=c["speed"], lang="en-gb" if c["voice"][0] == "b" else "en-us")
                sf.write(raw, a, sr)
                p = c["pitch"]
            trim = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
            af = (f"asetrate={int(24000*p)},aresample={SR},atempo={1/p:.4f}," if p != 1 else f"aresample={SR},") + trim + ",loudnorm=I=-17:TP=-2"
            if c["echo"]:
                af += ",bass=g=3,aecho=0.8:0.6:60|130:0.22|0.12"
            tmp = f.with_suffix(".tmp.wav")
            subprocess.run([ffmpeg(), "-v", "error", "-y", "-i", str(raw), "-af", af, "-ar", str(SR), "-ac", "1", str(tmp)], check=True)
            tmp.replace(f)
            print(f"  {who}: {text}")
        a, _ = sf.read(f)
        h = SR // FPS
        e = np.sqrt((a[:len(a) // h * h].reshape(-1, h) ** 2).mean(1)) if len(a) >= h else np.zeros(1)
        e = np.clip(e / max(1e-6, np.percentile(e, 90)), 0, 1)
        e[e < .18] = 0
        out.append((len(a) / SR, [round(float(v), 2) for v in e], str(f)))
    return out


# ------------------------------------------------------------------ pictures
class Stage:
    """A hidden browser window that draws the frames."""

    def __init__(self, film):
        from playwright.sync_api import sync_playwright
        self.pw = sync_playwright().start()
        args, err = ["--allow-file-access-from-files"], None
        own = os.environ.get("PUPPET_BROWSER")
        for o in ([dict(executable_path=own)] if own else [{}, dict(channel="msedge"), dict(channel="chrome")]):
            try:
                self.b = self.pw.chromium.launch(args=args, **o)
                break
            except Exception as e:
                err = err or e
        else:
            self.pw.stop()
            raise StoryError(f"No browser could be started. Run: python -m playwright install chromium\n{err}")
        self.p = self.b.new_page()
        self.errors = []
        self.p.on("pageerror", lambda e: self.errors.append(f"{e}\n{getattr(e, 'stack', '')}"[:900]))
        self.p.add_init_script("window.FILM=" + json.dumps(film))
        self.p.goto((WEB / "stage.html").as_uri())
        self.p.evaluate("document.fonts.ready.then(()=>1)")
        if self.errors:
            raise RuntimeError("The drawing code failed to load: " + self.errors[0])

    def jpg(self, t, q=.93):
        u = self.p.evaluate("([t,q])=>renderAt(t).toDataURL('image/jpeg',q)", [t, q])
        return base64.b64decode(u.split(",")[1])

    def sheet(self, times, cols, k, labels):
        u = self.p.evaluate("""([ts,cols,k,lb])=>{const s=document.createElement('canvas'),w=W*k|0,h=H*k|0,n=26;s.width=cols*w;s.height=Math.ceil(ts.length/cols)*(h+n);const x=s.getContext('2d');x.fillStyle='#111';x.fillRect(0,0,s.width,s.height);
          ts.forEach((t,i)=>{const X=(i%cols)*w,Y=(i/cols|0)*(h+n);x.drawImage(renderAt(t),X,Y+n,w,h);x.fillStyle='#fff';x.font='16px sans-serif';x.fillText(lb[i],X+6,Y+18)});return s.toDataURL('image/jpeg',.88)}""", [times, cols, k, labels])
        return base64.b64decode(u.split(",")[1])

    def close(self):
        self.b.close()
        self.pw.stop()


def segment(film_file, k, n, dst):
    film = json.loads(Path(film_file).read_text(encoding="utf-8"))
    N = round(film["total"] * FPS)
    a, z = N * k // n, N * (k + 1) // n
    st = Stage(film)
    f = subprocess.Popen([ffmpeg(), "-v", "error", "-y", "-f", "mjpeg", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
                          "-pix_fmt", "yuv420p", "-threads", "2", dst], stdin=subprocess.PIPE)
    for i in range(a, z):
        f.stdin.write(st.jpg(i / FPS))
        if (i - a) % 12 == 11:
            print("+12", flush=True)
    f.stdin.close()
    st.close()
    if f.wait() or st.errors:
        sys.exit("\n".join(st.errors) or "ffmpeg failed")
    print(f"+{(z - a) % 12}", flush=True)


def render_video(film, folder):
    import threading
    ff, N = folder / "film.json", round(film["total"] * FPS)
    ff.write_text(json.dumps(film), encoding="utf-8")
    n = int(os.environ.get("PUPPET_WORKERS") or max(1, min(6, (os.cpu_count() or 2) - 1)))
    done, t0 = [0], time.time()
    segs = [folder / f"part{k}.mp4" for k in range(n)]
    procs = [subprocess.Popen([sys.executable, str(Path(__file__).resolve()), "_segment", str(ff), str(k), str(n), str(s)], stdout=subprocess.PIPE, text=True) for k, s in enumerate(segs)]

    def watch(p):
        for line in p.stdout:
            if line.startswith("+"):
                done[0] += int(line[1:])
                el = time.time() - t0
                print(f"\r  drawing {done[0]}/{N} frames, about {el / max(done[0], 1) * (N - done[0]) / 60:.1f} min left   ", end="", flush=True)
    th = [threading.Thread(target=watch, args=(p,)) for p in procs]
    [x.start() for x in th]
    [x.join() for x in th]
    print()
    if any(p.wait() for p in procs):
        raise RuntimeError("Drawing stopped early; see the message above. If memory ran out, set PUPPET_WORKERS=1 and try again.")
    (folder / "parts.txt").write_text("".join(f"file '{s.name}'\n" for s in segs))
    return segs


# ------------------------------------------------------------------ commands
def prepare(path, voices):
    story = load_story(path)
    c = Compiler(story)
    film = c.compile()
    if voices:
        print("Voices:")
        v = make_voices(c, Path(path).resolve().parent)
        c = Compiler(story, v)
        film = c.compile()
        film["voices"] = [x[2] for x in v]
    for w in c.warn:
        print("Note:", w)
    folder = OUT / re.sub(r"[^\w-]+", "-", Path(path).stem)
    folder.mkdir(parents=True, exist_ok=True)
    return film, folder


def srt_time(t):
    ms = round(max(0, t) * 1000)
    return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"


def cmd_check(path):
    film, _ = prepare(path, False)
    print(f'OK: {len(film["scenes"])} scenes, {len(film["shots"])} shots, about {film["total"]:.0f} seconds.')


def cmd_preview(path):
    film, folder = prepare(path, False)
    st = Stage(film)
    k = .3 if film["W"] < film["H"] else .26
    shots = film["shots"]
    f = folder / "preview.jpg"
    f.write_bytes(st.sheet([s["t0"] + s["D"] * .62 for s in shots], 6 if k == .3 else 3, k, [f'shot {i+1}  {s["t0"]:.1f}s' for i, s in enumerate(shots)]))
    err = st.errors
    st.close()
    if err:
        raise RuntimeError(err[0])
    print(f"Saved {f}  ({len(shots)} shots, about {film['total']:.0f} s)")


def cmd_frame(path, *times):
    film, folder = prepare(path, (MODELS / "kokoro-v1.0.onnx").exists())
    st = Stage(film)
    for t in times:
        f = folder / f"frame-{float(t):.2f}.jpg"
        f.write_bytes(st.jpg(float(t)))
        print("Saved", f)
    st.close()


def cmd_puppets(*names):
    lib = json.loads((ROOT / "puppets.json").read_text(encoding="utf-8"))
    names = names or [k for k in lib if k[0] != "_"]
    shots = [dict(cast=[dict(who=n, x=50, face="right")], shots=[dict(camera=f"medium {n}", card=[n.replace("_", " ")])]) for n in names]
    film = Compiler(dict(cast={n: {"puppet": n} for n in names}, scenes=shots)).compile()
    st = Stage(film)
    OUT.mkdir(exist_ok=True)
    (OUT / "puppets.jpg").write_bytes(st.sheet([s["t0"] + .7 for s in film["shots"]], min(7, len(names)), .26 if len(names) > 3 else .5, list(names)))
    st.close()
    print("Saved", OUT / "puppets.jpg")


def cmd_render(path):
    from sound import mix
    t0 = time.time()
    film, folder = prepare(path, True)
    print(f"Length {film['total']:.1f} s")
    title = re.sub(r'[\\/:*?"<>|]+', "", load_story(path).get("title") or Path(path).stem).strip()
    mix(film, folder / "sound.wav")
    segs = render_video(film, folder)
    video = folder / f"{title}.mp4"
    subprocess.run([ffmpeg(), "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(folder / "parts.txt"), "-i", str(folder / "sound.wav"), "-c:v", "copy",
                    "-af", "loudnorm=I=-15:TP=-1.5", "-ar", str(SR), "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(video)], check=True)
    cues = [c for s in film["shots"] for c in s["cues"]]
    (folder / "captions.srt").write_text("\n".join(f"{i+1}\n{srt_time(a)} --> {srt_time(b)}\n{s}\n" for i, (a, b, s) in enumerate(cues)), encoding="utf-8")
    st = Stage(film)
    s = next((s for s in film["shots"] if s["card"]), film["shots"][0])
    (folder / "cover.jpg").write_bytes(st.jpg(s["t0"] + s["D"] * .6, .95))
    st.close()
    for f in segs + [folder / "parts.txt", folder / "sound.wav"]:
        f.unlink(missing_ok=True)
    print(f"Done in {(time.time() - t0) / 60:.1f} min.\n  Video:    {video}\n  Captions: {folder / 'captions.srt'}\n  Cover:    {folder / 'cover.jpg'}")


def cmd_setup():
    MODELS.mkdir(exist_ok=True)
    for name, size in MODEL_FILES.items():
        f = MODELS / name
        if f.exists() and f.stat().st_size == size:
            print("Already here:", name)
            continue
        part = f.with_suffix(".part")

        def hook(n, b, total):
            print(f"\r  downloading {name}: {min(100, n * b * 100 // max(total, 1))}%", end="", flush=True)
        urllib.request.urlretrieve(MODEL_URL + name, part, hook)
        print()
        if part.stat().st_size != size:
            raise StoryError(f"{name} did not download completely. Run setup again.")
        part.replace(f)
    st = Stage(Compiler(dict(cast={"boy": "boy"}, scenes=[dict(cast=["boy"], shots=[{}])])).compile())
    st.jpg(.5)
    st.close()
    subprocess.run([ffmpeg(), "-v", "error", "-version"], check=True, stdout=subprocess.DEVNULL)
    print("Setup complete. Try: python studio.py render stories/nachiketa.json")


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    a = sys.argv[1:]
    cmds = dict(setup=cmd_setup, check=cmd_check, preview=cmd_preview, frame=cmd_frame, render=cmd_render, puppets=cmd_puppets)
    if a and a[0] == "_segment":
        return segment(a[1], int(a[2]), int(a[3]), a[4])
    if not a or a[0] not in cmds or (a[0] in ("check", "preview", "frame", "render") and len(a) < 2):
        print(__doc__)
        return 1
    try:
        cmds[a[0]](*a[1:])
    except StoryError as e:
        print(f"\nPlease fix:\n{e}")
        return 1
    except FileNotFoundError as e:
        print(f"\nFile not found: {e.filename}")
        return 1


if __name__ == "__main__":
    sys.exit(main())
