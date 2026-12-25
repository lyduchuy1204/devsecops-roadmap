log_file_has_lines() {
  kubectl -n puffin exec deployment/billing -- grep -q invoice /var/log/billing/billing.log
}

kubectl create namespace puffin
kubectl apply -f - <<'YAML'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: billing
  namespace: puffin
  labels:
    app: billing
spec:
  replicas: 1
  selector:
    matchLabels:
      app: billing
  template:
    metadata:
      labels:
        app: billing
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: billing
          image: busybox:1.37
          command:
            - sh
            - -c
            - |
              mkdir -p /var/log/billing
              number=1000
              while true; do
                number=$((number + 1))
                echo "$(date) invoice $number sent" >> /var/log/billing/billing.log
                sleep 3
              done
          resources:
            requests:
              cpu: 10m
              memory: 16Mi
YAML
kubectl -n puffin rollout status deployment billing --timeout 180s
eventually 60 log_file_has_lines
