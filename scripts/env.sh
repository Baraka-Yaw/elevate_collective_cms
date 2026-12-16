# Shared by the backup scripts: reads one setting from the environment, or else from .env.
# (.env is not sourced whole: values such as EMAIL_FROM contain spaces and angle brackets.)
env_value() {
  local name="$1"
  if [ -n "${!name:-}" ]; then printf '%s' "${!name}"; return; fi
  [ -f .env ] || return 0
  # A setting missing from .env is empty, not an error
  { grep -E "^${name}=" .env || true; } | tail -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//' -e "s/^'//" -e "s/'$//"
}
