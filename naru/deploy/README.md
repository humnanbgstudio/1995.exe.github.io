# 공동 서버 운영

한 프로세스가 같은 세계의 플레이어와 몬스터를 관리한다. systemd의 naru.service는 /opt/naru 아래 server.py와 public 폴더를 실행한다. SQLite 파일은 배포 폴더 밖의 StateDirectory에 있다. 배포할 때 소스와 정적 파일만 갱신한다. DB와 백업을 Git에 추가하지 않는다. 재시작하면 플레이어는 다시 로그인해야 한다.

기존 HTTPS 가상 호스트에 naru.nginx를 포함한다. nginx의 http 블록에는 다음 두 설정이 필요하다. 기존 links 설정은 한 번만 선언한다.

```nginx
limit_req_zone $binary_remote_addr zone=naru_game:1m rate=70r/s;
limit_conn_zone $binary_remote_addr zone=links:1m;
```

외부 접속은 HTTPS의 /naru/ 경로를 사용한다. 백엔드는 루프백에서만 실행한다. nginx 구성을 바꾸면 nginx -t 통과 후 다시 읽어 들인다. 정적 사이트는 DOS 첫 화면의 blue95-web 주소를 읽는다. 서버가 중단되면 1인용 계정을 대신 만들지 않는다.
