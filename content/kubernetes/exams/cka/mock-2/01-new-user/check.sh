certificate() {
  node control-plane openssl x509 -noout "$@" <"$WORK/mira.crt"
}

is_signed_for_mira() {
  node control-plane openssl verify -CAfile /etc/kubernetes/pki/ca.crt <"$WORK/mira.crt" &&
    certificate -subject | grep -Eq 'CN ?= ?mira(,|$)'
}

is_valid_for_7_days() {
  certificate -checkend $((6 * 86400)) && ! certificate -checkend $((8 * 86400))
}

reads_pods() {
  local verb
  for verb in get list watch; do
    can_i mira -n baikal "$verb" pods || return 1
  done
  can_i mira -n baikal get pods --subresource=log
}

has_no_extra_rights() {
  can_i mira -n baikal get pods &&
    cannot_i mira -n baikal delete pods &&
    cannot_i mira -n baikal get secrets &&
    cannot_i mira -n default list pods
}

with_her_kubeconfig() {
  command kubectl --kubeconfig "$WORK/mira.kubeconfig" --request-timeout=15s "$@"
}

kubeconfig_is_ready() {
  equals "$(with_her_kubeconfig auth whoami -o 'jsonpath={.status.userInfo.username}')" mira &&
    equals "$(with_her_kubeconfig config view --minify -o 'jsonpath={.contexts[0].context.namespace}')" baikal
}

check 2 "mira.crt is a certificate for mira, signed by the cluster" is_signed_for_mira
check 1 "the certificate is valid for 7 days" is_valid_for_7_days
check 2 "mira can get, list, and watch Pods and read their logs" reads_pods
check 1 "mira has no other rights" has_no_extra_rights
check 1 "mira.kubeconfig opens the namespace baikal as mira" kubeconfig_is_ready
