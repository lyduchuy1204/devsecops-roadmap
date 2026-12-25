pulse_waits() {
  is Pending '{.items[0].status.phase}' -n kivu pods -l app=pulse
}

node worker kubeadm reset --force
node worker sh -c 'rm -f /etc/cni/net.d/*'
kubectl delete node ops-worker
kubectl -n kube-system delete secret --field-selector type=bootstrap.kubernetes.io/token
kubectl create namespace kivu
kubectl apply -f - <<'YAML'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: pulse
  namespace: kivu
spec:
  replicas: 1
  selector:
    matchLabels:
      app: pulse
  template:
    metadata:
      labels:
        app: pulse
    spec:
      containers:
        - name: pulse
          image: busybox:1.36
          command: ["sleep", "1d"]
          resources:
            requests:
              cpu: 10m
              memory: 16Mi
YAML
eventually 60 pulse_waits
