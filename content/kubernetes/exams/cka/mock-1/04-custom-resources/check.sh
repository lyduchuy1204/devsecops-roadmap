crds_are_listed() {
  equals "$(sed 's#.*/##; s/[[:space:]]*$//; /^$/d' "$WORK/crds.txt" | sort | tr '\n' ' ')" \
    'brokers.relay.example.com channels.relay.example.com consumers.relay.example.com '
}

retention_is_documented() {
  tr -s '[:space:]' ' ' <"$WORK/retention.txt" | grep -q 'counted from the first delivery'
}

orders_is() {
  is "$1" "$2" -n gannet channels.relay.example.com orders
}

check 1 "crds.txt has the CRDs of relay.example.com" crds_are_listed
check 1 "retention.txt has the documentation of the field" retention_is_documented
check 2 "Channel orders uses the Broker east and has 6 partitions" \
  orders_is 'east 6' '{.spec.brokerRef.name} {.spec.partitions}'
check 1 "Channel orders delivers exactly once with the header order-id" \
  orders_is 'ExactlyOnce order-id' '{.spec.delivery} {.spec.deduplicationHeader}'
check 1 "Channel orders keeps messages for 3 days" orders_is 72 '{.spec.retention.hours}'
