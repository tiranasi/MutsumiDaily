from datetime import datetime, timezone
from pathlib import Path
import os
import platform
import re
import shutil
import socket
import subprocess

try:
    import psutil
except ImportError:  # pragma: no cover - deployment dependency fallback
    psutil = None


def _now():
    return datetime.now(timezone.utc).isoformat()


def _round(value, digits=1):
    if value is None:
        return None
    return round(float(value), digits)


def _disk_usage(path):
    if not Path(path).exists():
        return None
    usage = shutil.disk_usage(path)
    used = usage.total - usage.free
    return {
        "path": path,
        "percent": _round((used / usage.total) * 100),
        "used_gb": _round(used / 1024**3, 2),
        "total_gb": _round(usage.total / 1024**3, 2),
        "free_gb": _round(usage.free / 1024**3, 2),
    }


def _network():
    if psutil:
        items = []
        for name, addrs in psutil.net_if_addrs().items():
            ipv4 = [addr.address for addr in addrs if getattr(addr, "family", None) == socket.AF_INET]
            if ipv4:
                items.append({"name": name, "ipv4": ipv4})
        return items
    return [{"name": "hostname", "ipv4": [socket.gethostbyname(socket.gethostname())]}]


def _thermal_zones():
    zones = {}
    for zone in Path("/sys/class/thermal").glob("thermal_zone*"):
        type_file = zone / "type"
        temp_file = zone / "temp"
        if not type_file.exists() or not temp_file.exists():
            continue
        try:
            name = type_file.read_text(encoding="utf-8", errors="replace").strip()
            raw = temp_file.read_text(encoding="utf-8", errors="replace").strip()
            value = float(raw) / 1000.0
            zones[name] = _round(value)
        except (OSError, ValueError):
            continue
    return zones


def _tegrastats():
    try:
        result = subprocess.run(
            ["tegrastats", "--interval", "1000"],
            capture_output=True,
            text=True,
            timeout=1.8,
            check=False,
        )
    except (FileNotFoundError, subprocess.TimeoutExpired):
        return {"available": False}

    line = (result.stdout or result.stderr or "").splitlines()
    if not line:
        return {"available": False}
    sample = line[0]
    gpu_match = re.search(r"GR3D_FREQ\s+(\d+)%", sample)
    temps = {name.lower(): float(value) for name, value in re.findall(r"([A-Za-z0-9_]+)@([0-9.]+)C", sample)}
    return {
        "available": True,
        "raw": sample,
        "gpu_percent": _round(gpu_match.group(1)) if gpu_match else None,
        "temperatures": temps,
    }


def get_system_stats():
    cpu_percent = psutil.cpu_percent(interval=0.1) if psutil else None
    cpu_count = psutil.cpu_count(logical=True) if psutil else os.cpu_count()

    if psutil:
        mem = psutil.virtual_memory()
        swap = psutil.swap_memory()
        memory = {
            "percent": _round(mem.percent),
            "used_mb": _round(mem.used / 1024**2),
            "total_mb": _round(mem.total / 1024**2),
            "available_mb": _round(mem.available / 1024**2),
        }
        swap_info = {
            "percent": _round(swap.percent),
            "used_mb": _round(swap.used / 1024**2),
            "total_mb": _round(swap.total / 1024**2),
        }
    else:
        memory = {"percent": None, "used_mb": None, "total_mb": None, "available_mb": None}
        swap_info = {"percent": None, "used_mb": None, "total_mb": None}

    tegra = _tegrastats()
    zones = _thermal_zones()
    tegra_temps = tegra.get("temperatures", {})
    cpu_temp = zones.get("CPU-therm") or zones.get("cpu-thermal") or tegra_temps.get("cpu")
    gpu_temp = zones.get("GPU-therm") or tegra_temps.get("gpu")

    return {
        "timestamp": _now(),
        "host": {
            "hostname": socket.gethostname(),
            "platform": platform.platform(),
            "machine": platform.machine(),
        },
        "cpu": {"percent": _round(cpu_percent), "cores": cpu_count},
        "memory": memory,
        "swap": swap_info,
        "gpu": {
            "available": bool(tegra.get("available")),
            "percent": tegra.get("gpu_percent"),
            "raw": tegra.get("raw"),
        },
        "temperature": {
            "cpu": _round(cpu_temp),
            "gpu": _round(gpu_temp),
            "zones": zones,
        },
        "disk": {
            "root": _disk_usage("/"),
            "sd64": _disk_usage("/mnt/sd64"),
        },
        "network": _network(),
    }
