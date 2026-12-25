HOST=shop.lynx.example

secret_has_certificate() {
  is kubernetes.io/tls '{.type}' -n lynx secret shop-tls &&
    equals "$(value '{.data.tls\.crt}' -n lynx secret shop-tls | base64 --decode)" "$(cat "$WORK/tls.crt")"
}

uses_public_class() {
  is cobalt '{.spec.ingressClassName}' -n lynx ingress shop
}

has_path() {
  value "{range .spec.rules[?(@.host==\"$HOST\")].http.paths[*]}{.path} {.pathType} {.backend.service.name} {.backend.service.port.number}{.backend.service.port.name}{\"\\n\"}{end}" \
    -n lynx ingress shop | grep -qxE "$1"
}

serves_https() {
  value '{range .spec.tls[*]}{.secretName} {.hosts[*]} {"\n"}{end}' -n lynx ingress shop | grep -q "^shop-tls .*$HOST "
}

check 1 "the Secret shop-tls has the given certificate" secret_has_certificate
check 1 "the Ingress uses the class of the public controller" uses_public_class
check 2 "/orders and all paths below it go to the Service orders" has_path '/orders/? Prefix orders (8080|http)'
check 1 "only the exact path /status goes to the Service status" has_path '/status Exact status (9090|http)'
check 1 "the Ingress serves HTTPS for the host with shop-tls" serves_https
