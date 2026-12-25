etcd_tools_work() {
  node control-plane etcdctl version && node control-plane etcdutl version
}

node control-plane rm -rf /var/backups/etcd /var/lib/etcd-drill
eventually 60 etcd_tools_work
