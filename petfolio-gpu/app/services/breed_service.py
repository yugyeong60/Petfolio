BREED_DETAIL_MAP = {
    1: "maltese, small white fluffy dog",
    2: "poodle, fluffy curly dog",
    3: "pomeranian, fluffy orange cream dog, round face",
    4: "bichon frise, fluffy white round dog",
    5: "golden retriever puppy, fluffy cream golden dog, floppy ears, smiling face",
    6: "persian cat, fluffy long hair cat, round face",
    7: "ragdoll cat, fluffy light-colored cat, blue eyes",
    8: "british shorthair cat, round face, plush short fur",
}

def get_breed_detail(breed_id: int) -> str:
    return BREED_DETAIL_MAP.get(breed_id, "cute fluffy pet")