TEMPLATE='{.spec.template'

backend_is_unchanged() {
  is 'prices http 8081' \
    "$TEMPLATE.metadata.labels.app} $TEMPLATE.spec.containers[0].ports[0].name} $TEMPLATE.spec.containers[0].ports[0].containerPort}" \
    -n curlew deployment prices
}

service_has_endpoints() {
  equals "$(value '{.items[*].endpoints[?(@.conditions.ready==true)].addresses[0]}' \
    -n curlew endpointslices -l kubernetes.io/service-name=prices | wc -w | tr -d ' ')" 2 && backend_is_unchanged
}

service_answers() {
  is 80 '{.spec.ports[0].port}' -n curlew service prices &&
    node worker curl -s -m 3 "http://$(value '{.spec.clusterIP}' -n curlew service prices)" | grep -q 'gold 2391'
}

board_shows_prices() {
  kubectl -n curlew-ui logs deployment/board --tail=1 | grep -q '^prices: gold 2391'
}

board_uses_name() {
  ! kubectl -n curlew-ui exec deployment/board -- printenv PRICES_URL | grep -qE '^(http://)?[0-9.]+(:|/|$)'
}

board_reaches_service() {
  eventually 10 board_shows_prices && board_uses_name
}

check 2 "the Service prices selects both Pods of the backend" service_has_endpoints
check 2 "the Service prices answers on port 80" service_answers
check 3 "the log of board shows the prices, with a DNS name in its settings" board_reaches_service
