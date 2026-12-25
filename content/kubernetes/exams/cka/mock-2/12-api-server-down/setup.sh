api_server_exits() {
  node control-plane sh -c 'grep -qs "NodeRestrictions.* is unknown" /var/log/pods/kube-system_kube-apiserver-*/kube-apiserver/*.log'
}

api_server_is_down() {
  ! kubectl get --raw /readyz >/dev/null 2>&1
}

node control-plane sed -i \
  -e 's#\(--enable-admission-plugins=NodeRestriction\)$#\1s#' \
  -e 's#\(--etcd-certfile=/etc/kubernetes/pki/\)apiserver-etcd-client.crt#\1etcd/apiserver-etcd-client.crt#' \
  /etc/kubernetes/manifests/kube-apiserver.yaml
eventually 180 api_server_exits && eventually 60 api_server_is_down
