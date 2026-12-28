"""توليد كلمات أغنية من برومبت — Gemini، مع اختيار الموديل من ListModels الحقيقي"""
import json, os, sys, time, urllib.error, urllib.request

KEY = (os.environ.get("GEMINI_API_KEY") or "").strip()
JOB = (os.environ.get("JOB") or "job").strip()
PROMPT = (os.environ.get("PROMPT") or "").strip()
STYLE = (os.environ.get("STYLE") or "").strip()
DIALECT = (os.environ.get("DIALECT") or "مصري").strip()
MOOD = (os.environ.get("MOOD") or "").strip()

BASE = "https://generativelanguage.googleapis.com/v1beta"


def save_error(msg):
    try:
        os.makedirs("lyrics", exist_ok=True)
        with open(os.path.join("lyrics", JOB + ".json"), "w", encoding="utf-8") as f:
            json.dump({"job": JOB, "error": str(msg)[:800]}, f, ensure_ascii=False, indent=2)
        print("ERROR:", str(msg)[:400])
    except Exception as e:
        print("SAVE_ERROR_FAILED", e)
    sys.exit(0)


SYSTEM = (
    "أنت كاتب أغاني مصري محترف. بتكتب كلمات أصلية جديدة، مش مقتبسة من أغنية موجودة. "
    "اللغة عامية مصرية طبيعية زي اللي بتتغنى فعلا، مش فصحى مترجمة. "
    "لازم ترجع JSON بس، من غير أي كلام حواليه."
)

ASK = f"""اكتب أغنية كاملة من الفكرة دي: «{PROMPT}»

النوع: {STYLE or 'حر، اختار الأنسب للفكرة'}
اللهجة: {DIALECT}
المزاج: {MOOD or 'زي ما الفكرة تتطلب'}

المطلوب:
- كلمات كاملة بالهيكل ده بالظبط وبالتاجات: [Intro] [Verse 1] [Pre-Chorus] [Chorus] [Verse 2] [Bridge] [Outro]
- كل مقطع 4 لـ8 سطور، والكورس يتكرر بنفس الكلام
- قافية سليمة وإيقاع يتركب على غنا
- عنوان قصير جذاب
- ملاحظة قصيرة (سطرين) عن اللحن والمقام والتوزيع

ارجع JSON بالشكل ده بالظبط:
{{"title":"العنوان","lyrics":"الكلمات كلها بالتاجات","note":"اللحن والمقام والتوزيع"}}"""


def http_json(url, payload=None, timeout=120):
    data = None
    headers = {}
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=headers,
                                 method="POST" if data else "GET")
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8"))


def pick_models():
    data = http_json(BASE + "/models?key=" + KEY + "&pageSize=200")
    names = []
    for m in data.get("models", []):
        methods = m.get("supportedGenerationMethods") or []
        name = (m.get("name") or "").replace("models/", "")
        if "generateContent" in methods and name:
            names.append(name)
    bad = ("tts", "image", "embedding", "aqa", "learnlm")
    names = [n for n in names if not any(b in n for b in bad)]
    flash = [n for n in names if "flash" in n and "thinking" not in n]
    others = [n for n in names if n not in flash]
    ordered = flash + others
    print("MODELS:", ",".join(names)[:600])
    print("PICKED:", ",".join(ordered[:5]))
    return ordered[:5]


def parse(txt):
    t = (txt or "").strip()
    if t.startswith("```"):
        t = t.split("```")[1]
        if t.startswith("json"):
            t = t[4:]
    obj = json.loads(t)
    return {
        "title": str(obj.get("title", "")).strip(),
        "lyrics": str(obj.get("lyrics", "")).strip(),
        "note": str(obj.get("note", "")).strip(),
    }


def main():
    if not KEY:
        save_error("مفيش GEMINI_API_KEY في الـsecrets")
    if not PROMPT:
        save_error("مفيش برومبت")
    models = pick_models()
    if not models:
        save_error("ListModels رجعت من غير أي موديل بيدعم generateContent")
    errs = []
    for m in models:
      for attempt in range(3):
        try:
            body = {
                "systemInstruction": {"parts": [{"text": SYSTEM}]},
                "contents": [{"role": "user", "parts": [{"text": ASK}]}],
                "generationConfig": {"temperature": 1.0,
                                     "responseMimeType": "application/json",
                                     "maxOutputTokens": 4096},
            }
            data = http_json(BASE + "/models/" + m + ":generateContent?key=" + KEY, body, 180)
            txt = ""
            for cand in data.get("candidates", []):
                for part in cand.get("content", {}).get("parts", []):
                    txt += part.get("text", "")
            out = parse(txt)
            if not out["lyrics"]:
                raise RuntimeError("كلمات فاضية")
            out.update({"job": JOB, "prompt": PROMPT, "style": STYLE,
                        "dialect": DIALECT, "mood": MOOD, "model": m,
                        "at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())})
            os.makedirs("lyrics", exist_ok=True)
            with open(os.path.join("lyrics", JOB + ".json"), "w", encoding="utf-8") as f:
                json.dump(out, f, ensure_ascii=False, indent=2)
            print("OK", m, len(out["lyrics"]))
            return
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", "ignore")[:160]
            errs.append(f"{m}#{attempt+1} -> HTTP {e.code}: {body}")
            if e.code in (503, 429) and attempt < 2:
                time.sleep(6)
                continue
            break
        except Exception as e:
            errs.append(f"{m}#{attempt+1} -> {type(e).__name__}: {e}")
            break
    save_error(" | ".join(errs) or "كل الموديلات فشلت")


try:
    main()
except SystemExit:
    raise
except Exception as exc:
    save_error(type(exc).__name__ + ": " + str(exc))
