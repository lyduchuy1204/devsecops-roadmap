release() {
  helm --kube-context "kind-$CLUSTER" --namespace ibis "$@"
}

image_is_missing() {
  value '{.items[*].status.containerStatuses[*].state.waiting.reason}' -n ibis pods -l app=tickets | grep -q 'ImagePull'
}

mkdir -p ferry/templates

cat >ferry/Chart.yaml <<'YAML'
apiVersion: v2
name: ferry
description: Information page of a ferry company
type: application
version: 0.3.0
appVersion: "1.37"
YAML

cat >ferry/values.yaml <<'YAML'
replicaCount: 1
image:
  repository: busybox
  tag: "1.37"
message: Welcome on board
service:
  port: 80
YAML

cat >ferry/templates/configmap.yaml <<'YAML'
apiVersion: v1
kind: ConfigMap
metadata:
  name: {{ .Release.Name }}
  namespace: {{ .Release.Namespace }}
data:
  index.html: {{ .Values.message | quote }}
YAML

cat >ferry/templates/deployment.yaml <<'YAML'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}
  namespace: {{ .Release.Namespace }}
  labels:
    app: {{ .Release.Name }}
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      app: {{ .Release.Name }}
  template:
    metadata:
      labels:
        app: {{ .Release.Name }}
      annotations:
        checksum/message: {{ .Values.message | sha256sum }}
    spec:
      terminationGracePeriodSeconds: 1
      containers:
        - name: web
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          command: ["httpd", "-f", "-p", "8080", "-h", "/www"]
          ports:
            - containerPort: 8080
          readinessProbe:
            httpGet:
              path: /
              port: 8080
          resources:
            requests:
              cpu: 10m
              memory: 16Mi
          volumeMounts:
            - name: page
              mountPath: /www
      volumes:
        - name: page
          configMap:
            name: {{ .Release.Name }}
YAML

cat >ferry/templates/service.yaml <<'YAML'
apiVersion: v1
kind: Service
metadata:
  name: {{ .Release.Name }}
  namespace: {{ .Release.Namespace }}
spec:
  selector:
    app: {{ .Release.Name }}
  ports:
    - port: {{ .Values.service.port }}
      targetPort: 8080
YAML

cat >lounge-values.yaml <<'YAML'
replicaCount: 3
image:
  tag: "1.36"
message: The lounge opens at 07:00
YAML

release install timetable ./ferry --create-namespace --wait --timeout 180s \
  --set message='Ferries leave every 20 minutes' --set service.port=8080
release install tickets ./ferry --wait --timeout 180s --set message='Tickets at pier 1'
release upgrade tickets ./ferry --wait --timeout 180s --set message='Tickets at pier 4'
release upgrade tickets ./ferry --set message='Tickets at pier 4' --set image.tag=1.73
release upgrade tickets ./ferry --set message='Tickets at pier 4' --set image.tag=1.73 --set replicaCount=2
eventually 120 image_is_missing
