#!/usr/bin/env bash

set -euo pipefail

readonly SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly PROJECT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
readonly DEFAULT_LOGO_PATH="${PROJECT_ROOT}/src/assets/logo.png"
readonly LOGO_PATH="${1:-${DEFAULT_LOGO_PATH}}"
readonly LOGO_NAME_PATH="${PROJECT_ROOT}/src/assets/logo-name.png"
readonly LOGO_WORDMARK_PATH="${PROJECT_ROOT}/src/assets/logo-wordmark.png"
readonly IOS_ICON_DIR="${PROJECT_ROOT}/ios/PulseChatApp/Images.xcassets/AppIcon.appiconset"
readonly ANDROID_RESOURCE_DIR="${PROJECT_ROOT}/android/app/src/main/res"
readonly NOTIFICATION_LOGO_PATH="${PROJECT_ROOT}/src/assets/notification-logo.png"
readonly ICON_BACKGROUND_HEX="${ICON_BACKGROUND_HEX:-FFFFFF}"
readonly NOTIFICATION_ICON_SATURATION_THRESHOLD="${NOTIFICATION_ICON_SATURATION_THRESHOLD:-20%}"
readonly NOTIFICATION_ICON_SCALE_PERCENT="${NOTIFICATION_ICON_SCALE_PERCENT:-92}"
readonly LOGO_NAME_CANVAS_SIZE="${LOGO_NAME_CANVAS_SIZE:-1254}"
readonly LOGO_NAME_ICON_SIZE="${LOGO_NAME_ICON_SIZE:-800}"
readonly LOGO_NAME_ICON_TOP_OFFSET="${LOGO_NAME_ICON_TOP_OFFSET:-70}"
readonly LOGO_NAME_WORDMARK_WIDTH="${LOGO_NAME_WORDMARK_WIDTH:-1120}"
readonly LOGO_NAME_WORDMARK_HEIGHT="${LOGO_NAME_WORDMARK_HEIGHT:-220}"
readonly LOGO_NAME_WORDMARK_BOTTOM_OFFSET="${LOGO_NAME_WORDMARK_BOTTOM_OFFSET:-45}"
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

render_android_notification_icon() {
  local size="$1"
  local output_path="$2"
  local inner_size=$((size * NOTIFICATION_ICON_SCALE_PERCENT / 100))
  local render_dir
  local mask_path

  render_dir="$(mktemp -d "${TEMP_DIR}/notification.XXXXXX")"
  mask_path="${render_dir}/mask.png"

  mkdir -p "$(dirname "${output_path}")"

  magick \
    "${LOGO_PATH}" \
    -background black \
    -alpha background \
    -alpha off \
    -colorspace HSL \
    -channel G \
    -separate \
    +channel \
    -threshold "${NOTIFICATION_ICON_SATURATION_THRESHOLD}" \
    -morphology Open Disk:3 \
    -trim \
    +repage \
    -resize "${inner_size}x${inner_size}" \
    -gravity center \
    -background black \
    -extent "${size}x${size}" \
    "${mask_path}"

  magick \
    -size "${size}x${size}" \
    xc:white \
    "${mask_path}" \
    -compose CopyOpacity \
    -composite \
    "${output_path}"

  echo "Updated: ${output_path#"${PROJECT_ROOT}/"} (${size}x${size}, notification mask)"
}

update_logo_name() {
  if [[ ! -f "${LOGO_WORDMARK_PATH}" ]]; then
    echo "Logo wordmark not found: ${LOGO_WORDMARK_PATH}" >&2
    exit 1
  fi

  echo
  echo "Updating logo with wordmark..."
  magick \
    -size "${LOGO_NAME_CANVAS_SIZE}x${LOGO_NAME_CANVAS_SIZE}" \
    xc:none \
    \( "${LOGO_PATH}" -trim +repage -resize "${LOGO_NAME_ICON_SIZE}x${LOGO_NAME_ICON_SIZE}" \) \
    -gravity north \
    -geometry "+0+${LOGO_NAME_ICON_TOP_OFFSET}" \
    -composite \
    \( "${LOGO_WORDMARK_PATH}" -trim +repage -resize "${LOGO_NAME_WORDMARK_WIDTH}x${LOGO_NAME_WORDMARK_HEIGHT}" \) \
    -gravity south \
    -geometry "+0+${LOGO_NAME_WORDMARK_BOTTOM_OFFSET}" \
    -composite \
    "${LOGO_NAME_PATH}"

  echo "Updated: ${LOGO_NAME_PATH#"${PROJECT_ROOT}/"}"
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

update_android_notification_icons() {
  local density
  local size
  local density_sizes=(
    "mdpi:24"
    "hdpi:36"
    "xhdpi:48"
    "xxhdpi:72"
    "xxxhdpi:96"
  )

  echo
  echo "Updating Android notification icons..."
  render_android_notification_icon "1024" "${NOTIFICATION_LOGO_PATH}"

  for density_size in "${density_sizes[@]}"; do
    density="${density_size%%:*}"
    size="${density_size##*:}"

    render_android_notification_icon \
      "${size}" \
      "${ANDROID_RESOURCE_DIR}/drawable-${density}/ic_notification.png"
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
    "20:icon-ipad-20@1x.png"
    "40:icon-ipad-20@2x.png"
    "29:icon-ipad-29@1x.png"
    "58:icon-ipad-29@2x.png"
    "40:icon-ipad-40@1x.png"
    "80:icon-ipad-40@2x.png"
    "76:icon-ipad-76@1x.png"
    "152:icon-ipad-76@2x.png"
    "167:icon-ipad-83.5@2x.png"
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
  require_command magick
  validate_source_logo
  update_logo_name
  update_android_icons
  update_android_notification_icons
  update_ios_icons

  echo
  echo "All launcher, app, and notification icons have been generated successfully."
  echo "Rebuild the Android and iOS apps to see the new launcher icon."
}

main "$@"
