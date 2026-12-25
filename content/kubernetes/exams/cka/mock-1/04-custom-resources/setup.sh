create_broker() {
  kubectl apply -f - <<'YAML'
apiVersion: relay.example.com/v1
kind: Broker
metadata:
  name: east
  namespace: gannet
spec:
  replicas: 1
  storage: 1Gi
YAML
}

kubectl create namespace gannet
kubectl apply -f - <<'YAML'
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: brokers.relay.example.com
spec:
  group: relay.example.com
  scope: Namespaced
  names:
    plural: brokers
    singular: broker
    kind: Broker
  versions:
    - name: v1
      served: true
      storage: true
      schema:
        openAPIV3Schema:
          type: object
          required: ["spec"]
          properties:
            spec:
              type: object
              description: The wanted state of the broker.
              required: ["storage"]
              properties:
                replicas:
                  type: integer
                  description: The number of broker Pods.
                  minimum: 1
                  maximum: 5
                  default: 1
                storage:
                  type: string
                  description: The size of the volume of each broker Pod.
      additionalPrinterColumns:
        - name: Replicas
          type: integer
          jsonPath: .spec.replicas
        - name: Storage
          type: string
          jsonPath: .spec.storage
---
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: channels.relay.example.com
spec:
  group: relay.example.com
  scope: Namespaced
  names:
    plural: channels
    singular: channel
    kind: Channel
  versions:
    - name: v1
      served: true
      storage: true
      schema:
        openAPIV3Schema:
          type: object
          description: A channel takes messages from producers and gives them to consumers.
          required: ["spec"]
          properties:
            spec:
              type: object
              description: The wanted state of the channel.
              required: ["brokerRef", "partitions", "retention"]
              properties:
                brokerRef:
                  type: object
                  description: The Broker that stores the messages. It must be in the namespace of the channel.
                  required: ["name"]
                  properties:
                    name:
                      type: string
                      description: The name of the Broker.
                      minLength: 1
                partitions:
                  type: integer
                  description: The number of parts that consumers can read at the same time.
                  minimum: 1
                  maximum: 24
                delivery:
                  type: string
                  description: How often a consumer can get the same message.
                  enum: ["AtMostOnce", "AtLeastOnce", "ExactlyOnce"]
                  default: AtLeastOnce
                deduplicationHeader:
                  type: string
                  description: The message header that identifies a message. ExactlyOnce needs it.
                  minLength: 1
                retention:
                  type: object
                  description: >-
                    The time that the broker keeps a message, counted from the first delivery.
                    A message that no consumer has read stays in the channel.
                  required: ["hours"]
                  properties:
                    hours:
                      type: integer
                      description: The time in hours.
                      minimum: 1
                      maximum: 336
                    action:
                      type: string
                      description: What the broker does with a message when the time is over.
                      enum: ["Delete", "Archive"]
                      default: Delete
              x-kubernetes-validations:
                - rule: "self.delivery != 'ExactlyOnce' || has(self.deduplicationHeader)"
                  message: "a channel with the delivery ExactlyOnce needs a deduplicationHeader"
      additionalPrinterColumns:
        - name: Broker
          type: string
          jsonPath: .spec.brokerRef.name
        - name: Partitions
          type: integer
          jsonPath: .spec.partitions
        - name: Delivery
          type: string
          jsonPath: .spec.delivery
---
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: consumers.relay.example.com
spec:
  group: relay.example.com
  scope: Namespaced
  names:
    plural: consumers
    singular: consumer
    kind: Consumer
  versions:
    - name: v1
      served: true
      storage: true
      schema:
        openAPIV3Schema:
          type: object
          required: ["spec"]
          properties:
            spec:
              type: object
              description: The wanted state of the consumer.
              required: ["channel"]
              properties:
                channel:
                  type: string
                  description: The name of the Channel that the consumer reads.
---
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: probes.metrics.relay.example.com
spec:
  group: metrics.relay.example.com
  scope: Namespaced
  names:
    plural: probes
    singular: probe
    kind: Probe
  versions:
    - name: v1
      served: true
      storage: true
      schema:
        openAPIV3Schema:
          type: object
          required: ["spec"]
          properties:
            spec:
              type: object
              description: The wanted state of the probe.
              required: ["channel"]
              properties:
                channel:
                  type: string
                  description: The name of the Channel that the probe measures.
YAML
eventually 60 create_broker
