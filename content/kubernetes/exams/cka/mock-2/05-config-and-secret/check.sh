config_is() {
  is "$2" "{.data.$1}" -n ladoga configmap billing-config
}

config_is_complete() {
  config_is CURRENCY VND &&
    config_is RETRIES 3 &&
    config_is 'rules\.conf' "$(cat "$WORK/rules.conf")" &&
    is true '{.immutable}' -n ladoga configmap billing-config
}

secret_is_complete() {
  is "$(printf billing | base64)" '{.data.username}' -n ladoga secret billing-db &&
    is "$(base64 <"$WORK/password.txt" | tr -d '\n')" '{.data.password}' -n ladoga secret billing-db
}

in_billing() {
  kubectl -n ladoga exec billing -- "$@"
}

variable_source() {
  value "{.spec.containers[0].env[?(@.name==\"$1\")].valueFrom.$2.name}" -n ladoga pod billing
}

variables_are_right() {
  equals "$(in_billing printenv CURRENCY)" VND &&
    equals "$(in_billing printenv DB_USER)" billing &&
    equals "$(variable_source CURRENCY configMapKeyRef)" billing-config &&
    equals "$(variable_source DB_USER secretKeyRef)" billing-db &&
    ! in_billing printenv RETRIES
}

rules_are_mounted() {
  equals "$(in_billing ls /etc/billing)" rules.conf &&
    equals "$(in_billing cat /etc/billing/rules.conf)" "$(cat "$WORK/rules.conf")"
}

password_is_mounted() {
  equals "$(in_billing ls /etc/billing-db)" password &&
    equals "$(in_billing cat /etc/billing-db/password)" "$(cat "$WORK/password.txt")" &&
    equals "$(in_billing stat -L -c %a /etc/billing-db/password)" 400
}

check 1 "the ConfigMap billing-config has 3 keys and is immutable" config_is_complete
check 1 "the Secret billing-db has the user name and the password" secret_is_complete
check 1 "CURRENCY and DB_USER come from the ConfigMap and the Secret" variables_are_right
check 1 "/etc/billing has only rules.conf" rules_are_mounted
check 1 "/etc/billing-db has only the password with the mode 0400" password_is_mounted
