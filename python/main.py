from datetime import datetime, timedelta

PROBLEMS = {"A": 500, "B": 1000, "C": 1500}
CONTEST_START = datetime(2026, 12, 14, 10, 0, 0)
DURATION_MIN = 120
PENALTY_MIN = 20

submissions = [
    (1, "asha", "A", "AC", "2026-12-14 10:08:12"),
    (2, "bala", "A", "WA", "2026-12-14 10:10:40"),
    (3, "bala", "A", "AC", "2026-12-14 10:15:05"),
    (4, "chen", "B", "WA", "2026-12-14 10:20:00"),
    (5, "asha", "B", "TLE", "2026-12-14 10:31:30"),
    (6, "asha", "B", "AC", "2026-12-14 10:44:10"),
    (7, "chen", "B", "AC", "2026-12-14 10:47:55"),
    (8, "bala", "C", "AC", "2026-12-14 11:30:00"),
    (9, "asha", "A", "AC", "2026-12-14 11:35:00"),
    (10, "dev", "A", "AC", "2026-12-14 12:05:00"),
    (11, "chen", "D", "AC", "2026-12-14 11:00:00"),
    (12, "chen", "A", "CE", "2026-12-14 11:10:00"),
    (13, "chen", "A", "AC", "2026-12-14 11:12:30"),
    (14, "eva", "C", "OK", "2026-12-14 10:50:00"),
]

VALID_VERDICTS = {"AC", "WA", "TLE", "RE", "CE"}
PENALTY_VERDICTS = {"WA", "TLE", "RE"}


def run_contest():
    contest_end = CONTEST_START + timedelta(minutes=DURATION_MIN)
    valid = []
    rejected = []
    for sub in submissions:
        sid, user, prob, verdict, raw_ts = sub
        ts = datetime.strptime(raw_ts, "%Y-%m-%d %H:%M:%S")

        if prob not in PROBLEMS:
            rejected.append((sub, "Unknown problem"))
        elif verdict not in VALID_VERDICTS:
            rejected.append((sub, "Unknown verdict"))
        elif not (CONTEST_START <= ts <= contest_end):
            rejected.append((sub, "Outside contest window"))
        else:
            valid.append((sid, user, prob, verdict, ts))
    valid.sort(key=lambda item: item[4])
    stats = {}
    first_blood = {p: None for p in PROBLEMS}
    attempts = {p: set() for p in PROBLEMS}

    for _, user, prob, verdict, ts in valid:
        user_probs = stats.setdefault(user, {})
        rec = user_probs.setdefault(prob, {"solved": False, "ac_time": None, "wrong": 0})
        if rec["solved"]:
            continue
        attempts[prob].add(user)

        if verdict == "AC":
            rec["solved"] = True
            rec["ac_time"] = ts
            if first_blood[prob] is None:
                first_blood[prob] = (user, ts)
        elif verdict in PENALTY_VERDICTS:
            rec["wrong"] += 1

    board = []
    grid = {}

    for user, user_probs in stats.items():
        score = 0
        penalty = 0
        row = {}

        for prob, points in PROBLEMS.items():
            if prob not in user_probs:
                row[prob] = "."
                continue

            rec = user_probs[prob]
            if rec["solved"]:
                mins = int((rec["ac_time"] - CONTEST_START).total_seconds() // 60)
                score += points
                penalty += mins + PENALTY_MIN * rec["wrong"]
                row[prob] = f"+{rec['wrong']} ({mins})"
            else:
                row[prob] = f"-{rec['wrong']}"

        grid[user] = row
        board.append((user, score, penalty))

    board.sort(key=lambda x: (-x[1], x[2]))

    print("REJECTED SUBMISSIONS:")
    for sub, reason in rejected:
        print(f"{sub} => {reason}")

    print("\nSCOREBOARD")
    print("Rank | User | Score | Penalty | " + " | ".join(PROBLEMS))

    prev_key = None
    rank = 0
    for idx, (user, score, penalty) in enumerate(board, start=1):
        if (score, penalty) != prev_key:
            rank = idx
            prev_key = (score, penalty)
        cols = " | ".join(grid[user][p] for p in PROBLEMS)
        print(f"{rank} | {user} | {score} | {penalty} | {cols}")

    print("\nFIRST BLOOD")
    for prob, fb in first_blood.items():
        info = f"{fb[0]} at {fb[1].time()}" if fb else "None"
        print(f"{prob}: {info}")

    print("\nACCEPTANCE RATES")
    for prob in PROBLEMS:
        solved_count = sum(1 for u in grid if grid[u][prob].startswith("+"))
        total_attempted = len(attempts[prob])
        rate = solved_count / total_attempted if total_attempted else 0.0
        print(f"{prob}: {solved_count}/{total_attempted} = {rate:.2f}")


if __name__ == "__main__":
    run_contest()
