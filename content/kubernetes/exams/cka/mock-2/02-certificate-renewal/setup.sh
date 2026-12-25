file_serial() {
  node control-plane openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -serial
}

served_serial() {
  node control-plane sh -c 'echo | openssl s_client -connect 127.0.0.1:6443 2>/dev/null | openssl x509 -noout -serial'
}

short_certificate_is_served() {
  equals "$(served_serial)" "$(file_serial)"
}

value '{.data.ClusterConfiguration}' -n kube-system configmap kubeadm-config |
  sed '/^certificateValidityPeriod:/d; $a certificateValidityPeriod: 96h0m0s' |
  node control-plane sh -c 'cat >/tmp/short.yaml'
node control-plane rm /etc/kubernetes/pki/apiserver.crt /etc/kubernetes/pki/apiserver.key
node control-plane kubeadm init phase certs apiserver --config /tmp/short.yaml
node control-plane rm /tmp/short.yaml
node control-plane sh -c 'cd /etc/kubernetes/pki && sha256sum apiserver-*.crt front-proxy-client.crt etcd/*.crt' >"$WORK/.other-certificates"
eventually 180 short_certificate_is_served
