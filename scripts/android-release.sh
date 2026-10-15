#!/usr/bin/env bash
set +x
set -euo pipefail

cd "$(dirname "$0")/.."

# Only public metadata is returned here; passwords are read from the terminal below.
IFS=$'\t' read -r keystore_file store_password_env key_password_env signing_task gradle_task < <(
  node - "$@" <<'NODE'
const config = require('./src/constants/androidSigning.json');
const [environment, action, ...extra] = process.argv.slice(2);
if (extra.length || !config.environments.includes(environment) || !Object.hasOwn(config.tasks, action)) {
  console.error('Usage: bash scripts/android-release.sh <local|staging> <check|apk|aab>');
  process.exit(1);
}
const variant = environment[0].toUpperCase() + environment.slice(1) + 'Release';
console.log([
  `${environment}/android/${config.keystoreFilename}`,
  config.storePasswordEnvironmentVariable,
  config.keyPasswordEnvironmentVariable,
  `:app:${config.tasks.check.prefix}${variant}${config.tasks.check.suffix}`,
  `:app:${config.tasks[action].prefix}${variant}${config.tasks[action].suffix}`,
].join('\t'));
NODE
)

if [[ ! -f "$keystore_file" ]]; then
  printf 'Missing signing keystore: %s\n' "$keystore_file" >&2
  exit 1
fi

trap 'unset password; unset "$store_password_env" "$key_password_env"' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
IFS= read -r -s -p "Keystore password ($1): " password < /dev/tty
printf '\n' > /dev/tty
if [[ -z "$password" ]]; then
  printf 'Signing password must not be empty.\n' >&2
  exit 1
fi

export "$store_password_env=$password" "$key_password_env=$password"
unset password
cd android
./gradlew "$signing_task" "$gradle_task" --console=plain --no-daemon --no-configuration-cache
