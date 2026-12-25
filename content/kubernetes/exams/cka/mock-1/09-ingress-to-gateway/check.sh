HOST=shop.heron.example
LISTENER='.spec.listeners[?(@.name=="https")]'

gateway() {
  is "$1" "$2" -n heron gateway shop-gateway
}

listener_serves_host() {
  gateway heron '{.spec.gatewayClassName}' &&
    gateway "443 HTTPS $HOST" "{$LISTENER.port} {$LISTENER.protocol} {$LISTENER.hostname}"
}

listener_terminates_tls() {
  gateway "Terminate Secret shop-tls" \
    "{$LISTENER.tls.mode} {$LISTENER.tls.certificateRefs[*].kind} {$LISTENER.tls.certificateRefs[*].name}"
}

route() {
  value "$1" -n heron httproute shop
}

route_is_attached() {
  equals "$(route '{.spec.parentRefs[*].name}')" shop-gateway &&
    [[ "$(route '{.spec.parentRefs[*].sectionName}')" =~ ^(https)?$ ]] &&
    [[ "$(route '{.spec.hostnames[*]}')" =~ ^($HOST)?$ ]]
}

route_paths() {
  kubectl -n heron get httproute shop -o go-template='{{range .spec.rules}}{{$rule := .}}{{range .matches}}{{.path.type}} {{.path.value}}{{range $rule.backendRefs}} {{.name}}:{{.port}}{{end}}{{"\n"}}{{end}}{{end}}'
}

paths_go_to_services() {
  route_paths | grep -qx 'Exact /pay payment:9000' && route_paths | grep -qx 'PathPrefix / storefront:80'
}

ingress_is_replaced() {
  exists -n heron gateway shop-gateway && exists -n heron httproute shop && ! exists -n heron ingress shop
}

check 2 "Gateway shop-gateway has the listener https for the host on port 443" listener_serves_host
check 1 "the listener terminates TLS with the certificate of the Ingress" listener_terminates_tls
check 1 "HTTPRoute shop is attached to the Gateway for the host" route_is_attached
check 2 "both paths go to the Services of the Ingress" paths_go_to_services
check 1 "the Ingress is replaced" ingress_is_replaced
