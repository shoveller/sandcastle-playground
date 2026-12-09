# 레슨 0008: sandcastle init의 OpenCode Dockerfile에서 이슈 트래커 도구만 뺀 것
FROM node:22-bookworm

RUN apt-get update && apt-get install -y git curl jq && rm -rf /var/lib/apt/lists/*

# sandcastle docker build-image가 내 UID/GID를 넘긴다. 컨테이너가 쓴 파일도 내 소유가 된다.
ARG AGENT_UID=1000
ARG AGENT_GID=1000
RUN groupmod -o -g $AGENT_GID node && usermod -o -u $AGENT_UID -g $AGENT_GID -d /home/agent -m -l agent node

# 실습 결과가 바뀌지 않게 버전을 고정한다
RUN npm install -g opencode-ai@1.19.6

USER ${AGENT_UID}:${AGENT_GID}
WORKDIR /home/agent
ENTRYPOINT ["sleep", "infinity"]
