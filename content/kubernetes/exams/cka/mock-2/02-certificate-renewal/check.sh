PKI=/etc/kubernetes/pki

table_is_from_before() {
  grep -q '^admin.conf ' "$WORK/expiration.txt" &&
    grep -q '^etcd-server ' "$WORK/expiration.txt" &&
    grep -Eq '^apiserver .* UTC +([0-9]d|[0-9]+[hm])' "$WORK/expiration.txt"
}

file_is_new() {
  node control-plane openssl x509 -in "$PKI/apiserver.crt" -noout -checkend $((300 * 86400))
}

served_certificate_is_new() {
  node control-plane sh -c "echo | openssl s_client -connect 127.0.0.1:6443 2>/dev/null | openssl x509 -noout -checkend $((300 * 86400))"
}

server_uses_new_certificate() {
  file_is_new && eventually 45 served_certificate_is_new
}

only_this_one_changed() {
  file_is_new &&
    node control-plane sh -c "cd $PKI && sha256sum -c --quiet" <"$WORK/.other-certificates" &&
    kubectl get --raw /readyz &&
    node_ready control-plane
}

check 1 "expiration.txt has the table from before the renewal" table_is_from_before
check 2 "the certificate file of the API server is renewed" file_is_new
check 2 "the running API server uses the new certificate" server_uses_new_certificate
check 1 "the other certificates are not changed, and the cluster is healthy" only_this_one_changed
