# 공동 서버 운영

한 프로세스가 같은 세계의 플레이어와 몬스터를 관리한다. systemd의 naru.service는 /opt/naru 아래 server.py와 public 폴더를 실행한다. SQLite 파일은 배포 폴더 밖의 StateDirectory에 있다. 배포할 때 소스와 정적 파일만 갱신한다. DB와 백업을 Git에 추가하지 않는다. 재시작하면 플레이어는 다시 로그인해야 한다.

기존 HTTPS 가상 호스트에 naru.nginx를 포함한다. nginx의 http 블록에는 다음 두 설정이 필요하다. 기존 links 설정은 한 번만 선언한다.

```nginx
limit_req_zone $binary_remote_addr zone=naru_game:1m rate=70r/s;
limit_conn_zone $binary_remote_addr zone=links:1m;
```

외부 접속은 HTTPS의 /naru/ 경로를 사용한다. 백엔드는 루프백에서만 실행한다. nginx 구성을 바꾸면 nginx -t 통과 후 다시 읽어 들인다. 정적 사이트는 DOS 첫 화면의 blue95-web 주소를 읽는다. 서버가 중단되면 1인용 계정을 대신 만들지 않는다.

## v0.88.5 지속 연결

서버와 동일한 Python 환경에 deploy/requirements.txt를 설치하고 stream.py를 server.py 옆에 둔다. 시스템 서비스와 nginx 조각을 함께 적용한다. 서버는 HTTP 8203과 WebSocket 8204를 루프백에만 연다. 외부 연결은 기존 HTTPS 호스트의 /naru/stream 경로를 사용한다. 계정과 로그아웃은 HTTP로 유지하며 소켓에서 브라우저 출처와 세션을 확인한다. 요청 처리 도중 세션이 만료되거나 취소되면 재인증한다.

평소 브라우저는 약 108ms마다 동기화하고 키 입력은 즉시 전송한다. 서버는 클라이언트마다 하나의 직전 상태를 보관한다. 재접속과 지역 변경 때는 상태 전체를 다시 보낸다. 연결이 끊기면 전송한 명령을 자동 재실행하지 않는다. 일시적으로 HTTP로 동기화하면서 소켓 연결을 다시 시도한다. 데이터베이스는 SQLite WAL과 synchronous FULL을 사용한다. 실행 중인 DB는 SQLite 백업 API로 복사한다.

- 기능 검사에는 python3 stream_check.py를 사용한다. 브라우저 검사에는 Chrome과 Playwright가 필요하며 CHECK_STREAM=1 python3 network_check.py로 실행한다.
- 부하 검사는 독립된 Linux 네트워크 네임스페이스 안에서 루프백만 켜고 일반 사용자로 실행한다. 운영 네트워크와 분리한다. HUNT=1 python3 stream_load.py 10 150은 10명이 산적소굴에서 150초 동안 두 명씩 사냥한다. HUNT를 생략하면 무작위 이동·기술·평타를 반복한다. 계정 인증은 시험 세션으로 대신한다. 타이밍은 소켓 연결 후 월드 입장부터 측정하며 CPU와 메모리에 시험 클라이언트도 포함된다.
