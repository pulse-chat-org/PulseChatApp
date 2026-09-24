#!/usr/bin/env bash

set -euo pipefail

readonly SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly PROJECT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
readonly DEFAULT_LOGO_PATH="${PROJECT_ROOT}/src/assets/logo.png"
readonly LOGO_PATH="${1:-${DEFAULT_LOGO_PATH}}"
readonly IOS_ICON_DIR="${PROJECT_ROOT}/ios/PulseChatApp/Images.xcassets/AppIcon.appiconset"
readonly ANDROID_RESOURCE_DIR="${PROJECT_ROOT}/android/app/src/main/res"
readonly ICON_BACKGROUND_HEX="${ICON_BACKGROUND_HEX:-FFFFFF}"
readonly TEMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/pulse-chat-icons.XXXXXX")"

cleanup() {
  rm -rf "${TEMP_DIR}"
}

trap cleanup EXIT

require_command() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Missing required command: $1" >&2
    exit 1
  fi
}

validate_source_logo() {
  if [[ ! -f "${LOGO_PATH}" ]]; then
    echo "Logo not found: ${LOGO_PATH}" >&2
    exit 1
  fi

  local width
  local height
  width="$(sips -g pixelWidth "${LOGO_PATH}" | awk '/pixelWidth/ {print $2}')"
  height="$(sips -g pixelHeight "${LOGO_PATH}" | awk '/pixelHeight/ {print $2}')"

  if [[ -z "${width}" || -z "${height}" ]]; then
    echo "Unable to read logo dimensions: ${LOGO_PATH}" >&2
    exit 1
  fi

  echo "Source logo: ${LOGO_PATH} (${width}x${height})"
  if [[ "${width}" != "${height}" ]]; then
    echo "The logo is not square. It will be centered on a square background."
  fi
}

render_icon() {
  local size="$1"
  local output_path="$2"
  local flatten_alpha="$3"
  local render_dir
  local resized_path
  local padded_path

  render_dir="$(mktemp -d "${TEMP_DIR}/render.XXXXXX")"
  resized_path="${render_dir}/resized.png"
  padded_path="${render_dir}/padded.png"

  mkdir -p "$(dirname "${output_path}")"

  sips \
    --resampleHeightWidthMax "${size}" \
    "${LOGO_PATH}" \
    --out "${resized_path}" >/dev/null

  sips \
    --padToHeightWidth "${size}" "${size}" \
    --padColor "${ICON_BACKGROUND_HEX}" \
    "${resized_path}" \
    --out "${padded_path}" >/dev/null

  if [[ "${flatten_alpha}" == "true" ]]; then
    local jpeg_path="${render_dir}/flattened.jpg"
    sips \
      --setProperty format jpeg \
      --setProperty formatOptions 100 \
      "${padded_path}" \
      --out "${jpeg_path}" >/dev/null
    sips \
      --setProperty format png \
      "${jpeg_path}" \
      --out "${output_path}" >/dev/null
  else
    cp "${padded_path}" "${output_path}"
  fi

  echo "Updated: ${output_path#"${PROJECT_ROOT}/"} (${size}x${size})"
}

update_android_icons() {
  local density
  local size
  local density_sizes=(
    "mdpi:48"
    "hdpi:72"
    "xhdpi:96"
    "xxhdpi:144"
    "xxxhdpi:192"
  )

  echo
  echo "Updating Android launcher icons..."
  for density_size in "${density_sizes[@]}"; do
    density="${density_size%%:*}"
    size="${density_size##*:}"

    render_icon \
      "${size}" \
      "${ANDROID_RESOURCE_DIR}/mipmap-${density}/ic_launcher.png" \
      "false"
    render_icon \
      "${size}" \
      "${ANDROID_RESOURCE_DIR}/mipmap-${density}/ic_launcher_round.png" \
      "false"
  done
}

update_ios_icons() {
  local icon_specs=(
    "40:icon-20@2x.png"
    "60:icon-20@3x.png"
    "58:icon-29@2x.png"
    "87:icon-29@3x.png"
    "80:icon-40@2x.png"
    "120:icon-40@3x.png"
    "120:icon-60@2x.png"
    "180:icon-60@3x.png"
    "1024:icon-1024.png"
  )
  local size
  local filename

  echo
  echo "Updating iOS app icons..."
  for icon_spec in "${icon_specs[@]}"; do
    size="${icon_spec%%:*}"
    filename="${icon_spec##*:}"
    render_icon "${size}" "${IOS_ICON_DIR}/${filename}" "true"
  done
}

main() {
  require_command sips
  require_command awk
  validate_source_logo
  update_android_icons
  update_ios_icons

  echo
  echo "All app icons have been generated successfully."
  echo "Rebuild the Android and iOS apps to see the new launcher icon."
}

main "$@"
