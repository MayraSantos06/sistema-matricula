#!/bin/sh
set -eu
MAVEN_VERSION=3.9.11
MAVEN_HOME="${HOME}/.m2/wrapper/dists/apache-maven-${MAVEN_VERSION}"
if [ ! -x "${MAVEN_HOME}/bin/mvn" ]; then
  echo "Baixando Apache Maven ${MAVEN_VERSION} para o cache local..."
  TEMP_DIR="$(mktemp -d)"
  trap 'rm -rf "${TEMP_DIR}"' EXIT
  curl -fsSL "https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/${MAVEN_VERSION}/apache-maven-${MAVEN_VERSION}-bin.zip" -o "${TEMP_DIR}/maven.zip"
  unzip -q "${TEMP_DIR}/maven.zip" -d "${TEMP_DIR}"
  mkdir -p "$(dirname "${MAVEN_HOME}")"
  mv "${TEMP_DIR}/apache-maven-${MAVEN_VERSION}" "${MAVEN_HOME}"
fi
exec "${MAVEN_HOME}/bin/mvn" "$@"
