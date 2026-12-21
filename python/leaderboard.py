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


# PY-120 Task 1
def validate_and_order_submissions(
    raw_submissions, problems, contest_start, duration_min, valid_verdicts
):
    """Validate submissions and return (valid_sorted_by_time, rejected_with_reasons)."""
    contest_end = contest_start + timedelta(minutes=duration_min)
    valid = []
    rejected = []

    for sub in raw_submissions:
        sid, user, prob, verdict, raw_ts = sub
        ts = datetime.strptime(raw_ts, "%Y-%m-%d %H:%M:%S")

        if prob not in problems:
            rejected.append((sub, "Unknown problem"))
        elif verdict not in valid_verdicts:
            rejected.append((sub, "Unknown verdict"))
        elif not (contest_start <= ts <= contest_end):
            rejected.append((sub, "Outside contest window"))
        else:
            valid.append((sid, user, prob, verdict, ts))

    valid.sort(key=lambda item: item[4])
    return valid, rejected


# PY-120 Task 2
def evaluate_attempts(valid_submissions, contest_start, penalty_verdicts):
    """Compute per-(user, problem) solve status, AC minute, and wrong-attempt counts."""
    stats = {}
    for _, user, prob, verdict, ts in valid_submissions:
        user_probs = stats.setdefault(user, {})
        rec = user_probs.setdefault(
            prob, {"solved": False, "ac_minute": None, "wrong": 0, "attempted": False}
        )
        if rec["solved"]:
            continue

        rec["attempted"] = True
        if verdict == "AC":
            rec["solved"] = True
            rec["ac_minute"] = int((ts - contest_start).total_seconds() // 60)
        elif verdict in penalty_verdicts:
            rec["wrong"] += 1

    return stats


# PY-120 Task 3
def rank_users(stats, problems, penalty_min):
    """Compute each user's score and penalty and return ranked entries."""
    board = []
    for user, user_probs in stats.items():
        score = 0
        penalty = 0
        for prob, points in problems.items():
            rec = user_probs.get(prob)
            if rec and rec["solved"]:
                score += points
                penalty += rec["ac_minute"] + penalty_min * rec["wrong"]
        board.append((user, score, penalty))

    board.sort(key=lambda x: (-x[1], x[2], x[0]))

    ranked = []
    prev_key = None
    rank = 0
    for idx, (user, score, penalty) in enumerate(board, start=1):
        if (score, penalty) != prev_key:
            rank = idx
            prev_key = (score, penalty)
        ranked.append((rank, user, score, penalty))
    return ranked


# PY-120 Task 4
def compute_problem_summary(valid_submissions, stats, problems):
    """Find first blood and acceptance rate (solved_users / attempted_users) per problem."""
    first_blood = {p: None for p in problems}
    for _, user, prob, verdict, ts in valid_submissions:
        if verdict == "AC" and first_blood[prob] is None:
            first_blood[prob] = (user, ts)

    acceptance = {}
    for prob in problems:
        attempted = sum(
            1 for u_probs in stats.values() if prob in u_probs and u_probs[prob]["attempted"]
        )
        solved = sum(
            1 for u_probs in stats.values() if prob in u_probs and u_probs[prob]["solved"]
        )
        rate = solved / attempted if attempted else 0.0
        acceptance[prob] = (solved, attempted, rate)

    return first_blood, acceptance


# PY-120 Task 5
def format_scoreboard_grid(ranked, stats, problems):
    """Build formatted scoreboard grid lines with +n (m), -n, and . per problem."""
    lines = ["Rank | User | Score | Penalty | " + " | ".join(problems)]
    for rank, user, score, penalty in ranked:
        user_probs = stats[user]
        cells = []
        for prob in problems:
            rec = user_probs.get(prob)
            if not rec:
                cells.append(".")
            elif rec["solved"]:
                cells.append(f"+{rec['wrong']} ({rec['ac_minute']})")
            else:
                cells.append(f"-{rec['wrong']}")
        lines.append(f"{rank} | {user} | {score} | {penalty} | " + " | ".join(cells))
    return lines


def main():
    valid, rejected = validate_and_order_submissions(
        submissions, PROBLEMS, CONTEST_START, DURATION_MIN, VALID_VERDICTS
    )
    stats = evaluate_attempts(valid, CONTEST_START, PENALTY_VERDICTS)
    ranked = rank_users(stats, PROBLEMS, PENALTY_MIN)
    first_blood, acceptance = compute_problem_summary(valid, stats, PROBLEMS)
    grid_lines = format_scoreboard_grid(ranked, stats, PROBLEMS)

    print("REJECTED SUBMISSIONS:")
    for sub, reason in rejected:
        print(f"{sub} => {reason}")

    print("\nSCOREBOARD")
    for line in grid_lines:
        print(line)

    print("\nFIRST BLOOD")
    for prob, fb in first_blood.items():
        info = f"{fb[0]} at {fb[1].time()}" if fb else "None"
        print(f"{prob}: {info}")

    print("\nACCEPTANCE RATES")
    for prob, (solved, attempted, rate) in acceptance.items():
        print(f"{prob}: {solved}/{attempted} = {rate:.2f}")


if __name__ == "__main__":
    main()
