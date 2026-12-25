# Lab

[English](README.md)

Đề thi thử chạy trên Kubernetes cluster thật. Script tạo cluster, dựng tình huống cho từng task và chấm điểm bài làm của bạn. Đề bài và đồng hồ nằm trên website: <https://roadmap.devopssolution.site/vi/exams/cka>.

## Chọn nơi chạy lab

### Trên trình duyệt

[Mở repository trong GitHub Codespaces](https://codespaces.new/lyduchuy1204/devsecops-roadmap?quickstart=1). Lần đầu mất vài phút để cài đủ tool. Hãy stop codespace khi bạn nghỉ, vì chỉ thời gian codespace đang chạy mới bị trừ vào số giờ miễn phí của tài khoản.

### Trên máy của bạn

Docker cần 4 CPU core và 8 GB memory. Bạn cần các tool sau:

| Tool | Phiên bản | Cài đặt |
| --- | --- | --- |
| Docker | mới nhất | [Get Docker](https://docs.docker.com/get-started/get-docker/) |
| kind | v0.33.0 | [kind quick start](https://kind.sigs.k8s.io/docs/user/quick-start/) |
| kubectl | v1.37 | [Install kubectl](https://kubernetes.io/docs/tasks/tools/) |
| Helm | v3 trở lên | [Install Helm](https://helm.sh/docs/intro/install/) |

**Windows**: script cần Bash nên bạn chạy trong WSL 2.

1. Mở PowerShell bằng quyền administrator, chạy `wsl --install`, rồi khởi động lại máy.
2. Cài Docker Desktop và bật tích hợp với WSL distribution của bạn trong Settings, Resources, WSL integration.
3. Mở terminal Ubuntu. Làm các bước tiếp theo tại đó, trong thư mục home của Linux, không phải trong `/mnt/c`.

**Linux và WSL**: `labs/setup-tools.sh` cài kind, bật completion cho kubectl và thêm alias `k`, giống như trên máy thi.

Lấy code về:

```bash
git clone https://github.com/lyduchuy1204/devsecops-roadmap.git
cd devsecops-roadmap
```

## Làm đề thi thử

```bash
labs/exam.sh start cka mock-1
```

Lệnh này tạo cluster và chuẩn bị mọi task, mất khoảng năm phút. Sau đó bạn bấm giờ trên website.

- Mỗi task ghi rõ context của nó. Hãy chuyển context trước khi làm: `kubectl config use-context kind-cka`.
- `docker exec -it cka-worker bash` mở shell trên một node, thay cho `ssh` trong kỳ thi. Gõ `exit` để quay ra.
- File mà task đưa cho bạn hoặc yêu cầu bạn ghi nằm trong `~/cka-mock-1/<số của task>`.

Chấm điểm khi làm xong:

```bash
labs/exam.sh check cka mock-1
```

Dòng cuối là mã kết quả. Dán mã này lên website để xem điểm theo từng domain.

Xóa toàn bộ lab:

```bash
labs/exam.sh stop cka mock-1
```

## Luyện từng task

Ghi thêm số của task để khởi động một lab nhỏ hơn:

```bash
labs/exam.sh start cka mock-1 3 12
labs/exam.sh check cka mock-1 12
```

## Khác gì so với kỳ thi thật

- Node là container chứ không phải máy ảo, nên bạn không luyện được phần upgrade package bằng `apt`. Bài [Cluster upgrade](https://roadmap.devopssolution.site/vi/learn/kubernetes/cluster-setup/cluster-upgrade) hướng dẫn phần đó.
- Bạn vào node bằng `docker exec` thay vì `ssh`.
- Lab không chạy Ingress controller hay Gateway controller. Với các task về Ingress và Gateway, script chỉ kiểm tra object của bạn.

## Khi gặp lỗi

| Lỗi | Cách xử lý |
| --- | --- |
| `Docker is not running` | Mở Docker Desktop, hoặc chạy `sudo systemctl start docker` trên Linux |
| Pod ở mãi trạng thái `Pending`, hoặc node chạy chậm | Cấp thêm memory cho Docker, hoặc khởi động ít task hơn mỗi lần |
| `too many open files` trong log của node | Tăng giới hạn inotify, xem [kind: known issues](https://kind.sigs.k8s.io/docs/user/known-issues/#pod-errors-due-to-too-many-open-files) |
| Lệnh start lỗi giữa chừng | Chạy `labs/exam.sh stop cka mock-1`, rồi start lại |
