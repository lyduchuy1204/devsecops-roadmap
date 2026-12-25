METRICS_SERVER=https://github.com/kubernetes-sigs/metrics-server/releases/download/v0.9.2/components.yaml
GATEWAY_API=https://github.com/kubernetes-sigs/gateway-api/releases/download/v1.7.1/standard-install.yaml

kubectl apply -f "$METRICS_SERVER"
kubectl -n kube-system patch deployment metrics-server --type json \
  --patch '[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'
kubectl apply --server-side -f "$GATEWAY_API"
kubectl -n kube-system rollout status deployment metrics-server --timeout 180s
