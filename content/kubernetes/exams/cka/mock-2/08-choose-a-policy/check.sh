fetch() {
  kubectl -n "$1" exec "$2" -- wget -qO- -T 2 "http://ledger.onega:$3"
}

checkout_is_allowed() {
  fetch onega-web checkout 80
}

other_pods_are_blocked() {
  checkout_is_allowed && ! fetch onega-web report 80 && ! fetch onega audit 80
}

metrics_port_is_blocked() {
  checkout_is_allowed && ! fetch onega-web checkout 9090
}

only_one_policy_is_new() {
  checkout_is_allowed &&
    is 'default-deny ledger-access' '{.items[*].metadata.name}' -n onega networkpolicies &&
    is '{}|["Ingress"]|' '{.spec.podSelector}|{.spec.policyTypes}|{.spec.ingress}' -n onega networkpolicy default-deny
}

answer_is_right() {
  grep -q 'policy-3' "$WORK/answer.txt" && ! grep -q 'policy-[12]' "$WORK/answer.txt"
}

check 2 "the Pod checkout in onega-web can open http://ledger.onega" eventually 10 checkout_is_allowed
check 2 "the Pods report and audit cannot open it" other_pods_are_blocked
check 1 "the port 9090 of ledger stays closed" metrics_port_is_blocked
check 1 "onega has default-deny without changes and one new policy" only_one_policy_is_new
check 1 "answer.txt names the right file" answer_is_right
