@echo off
setlocal
set "MAVEN_VERSION=3.9.11"
set "MAVEN_HOME=%USERPROFILE%\.m2\wrapper\dists\apache-maven-%MAVEN_VERSION%\apache-maven-%MAVEN_VERSION%"
if not exist "%MAVEN_HOME%\bin\mvn.cmd" (
  echo Baixando Apache Maven %MAVEN_VERSION% para o cache local...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; $target='%MAVEN_HOME%'; $zip=Join-Path $env:TEMP 'apache-maven-%MAVEN_VERSION%.zip'; New-Item -ItemType Directory -Force -Path (Split-Path $target) | Out-Null; Invoke-WebRequest -Uri 'https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/%MAVEN_VERSION%/apache-maven-%MAVEN_VERSION%-bin.zip' -OutFile $zip; Expand-Archive -Path $zip -DestinationPath $env:TEMP -Force; Move-Item -Path (Join-Path $env:TEMP 'apache-maven-%MAVEN_VERSION%') -Destination $target -Force; Remove-Item -LiteralPath $zip -Force"
  if errorlevel 1 exit /b 1
)
call "%MAVEN_HOME%\bin\mvn.cmd" %*
