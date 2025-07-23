# Bản Prototype (mẫu) phiên bản Python Flask cho toàn bộ các Service
## Mục đích: tạo nhanh bản mẫu để demo, từ đó hoàn thiện nghiệp vụ, thiết kế cho bản Optimaze.
![alt text](image.png)
## Hê thống có 3 Service chính:
### 1. Service AI: chịu trách nhiệm tự động phát hiện khuôn mặt, nhận diện, gửi thông tin checkin-out cho Service IMS.
### 2. Service IMS: chịu trách nhiệm thu thập dữ liệu checkin-out của nhân viên, quản lý các thiết bị điểm danh và chi nhánh mà các thiết bị thuộc về, thêm nhân viên ( trong trường hợp HRM Outdate)
### 3. Service HRM: Chịu trách nhiệm quản lý full thông tin nhân viên, đồng bộ dữ liệu nhân viên ( 1 phần nhỏ thông tin cơ bản) về IMS, và đồng bộ về Service AI ( có cả ảnh).

### Vẫn phải lưu ý, đây là bản demo chỉ để chạy được, chưa phải bản tối ưu.
