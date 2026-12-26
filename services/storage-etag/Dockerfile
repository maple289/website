# syntax=docker/dockerfile:1
# Supabase Storage v1.60.4, linux/amd64. Keep the upstream entrypoint and dependencies.
FROM supabase/storage-api@sha256:6f706c1184d97b081446527bb62a3193d3d47ad0daafcf738fd5c3e5a62aed97 AS upstream
FROM upstream AS build
WORKDIR /build
RUN apk add --no-cache patch
ADD --checksum=sha256:e53cf89f7f27dd86d1c4012cef3907cc811d7f28dc4a54c007bdd9ca6255c0ea https://codeload.github.com/supabase/storage/tar.gz/refs/tags/v1.60.4 source.tar.gz
ADD --checksum=sha256:9573bb2233aab0f9ea7647d5cca9726113cc1768de61d66b17267f4db84488f6 https://registry.npmjs.org/@esbuild/linux-x64/-/linux-x64-0.28.2.tgz esbuild.tar.gz
RUN tar -xzf source.tar.gz --strip-components=1 && tar -xzf esbuild.tar.gz package/bin/esbuild
COPY storage.patch compile.py SHA256SUMS ./
RUN patch --batch --fuzz=0 -p1 < storage.patch && python3 compile.py package/bin/esbuild

FROM upstream
COPY --from=build /build/overlay/ /app/dist/
