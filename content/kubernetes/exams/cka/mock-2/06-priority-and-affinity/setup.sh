kubectl create namespace volta
kubectl label node cka-control-plane volta/disk=hdd
kubectl label node cka-worker volta/disk=nvme
kubectl label node cka-worker2 volta/disk=ssd
