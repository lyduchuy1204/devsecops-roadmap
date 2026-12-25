busiest_is_named() {
  equals "$(tr -d '[:space:]' <"$WORK/busiest.txt")" press-2
}

error_lines() {
  local pod sheet
  for pod in press-1 press-2 press-3; do
    for sheet in 9 34 57; do
      printf 'ERROR %s sheet %s is jammed\n' "$pod" "$sheet"
    done
  done
}

errors_are_complete() {
  equals "$(grep -o 'ERROR .*' "$WORK/errors.txt" | sort)" "$(error_lines | sort)" &&
    ! grep -v 'ERROR' "$WORK/errors.txt" | grep -q .
}

crash_is_saved() {
  grep -q 'ERROR batch 7731 has no signature' "$WORK/crash.txt" && ! grep -q 'batch 7732' "$WORK/crash.txt"
}

warnings_are_saved() {
  grep -q 'FailedMount' "$WORK/warnings.txt" && ! grep -q 'Normal' "$WORK/warnings.txt"
}

check 2 "busiest.txt has the name of the right Pod" busiest_is_named
check 2 "errors.txt has all ERROR lines of the three Pods and nothing else" errors_are_complete
check 2 "crash.txt has the log of the crashed container" crash_is_saved
check 1 "warnings.txt has the events of the type Warning" warnings_are_saved
