kubectl create namespace ladoga
printf 'max_amount=5000000\nround_to=1000\n' >"$WORK/rules.conf"
head -c 15 /dev/urandom | base64 | tr -d '\n' >"$WORK/password.txt"
