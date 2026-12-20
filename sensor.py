"""Ubuntu BLE reader for Xiaomi thermometers with the EBE0CCC1 characteristic."""
import asyncio
import json
import os
from pathlib import Path
import struct
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
CONFIG = ROOT / '.smartdesk' / 'desk' / 'bluetooth.json'
READING = 'ebe0ccc1-7a0a-4b0c-8a1a-6ff2997da3a6'


def adapter():
    # Adapter numbers can change between boots.
    import dbus
    obj = dbus.SystemBus().get_object('org.bluez', '/')
    devices = dbus.Interface(obj, 'org.freedesktop.DBus.ObjectManager').GetManagedObjects()
    for name, props in devices.items():
        info = props.get('org.bluez.Adapter1', {})
        if info.get('Powered') and 'central' in info.get('Roles', []):
            return str(name).split('/')[-1]
    raise ValueError('Açık bir BLE adaptörü bulunamadı.')


def decode(data):
    if len(data) not in (3, 5):
        raise ValueError('Ölçüm biçimi desteklenmiyor.')
    raw, humidity = struct.unpack_from('<hB', data)
    if not -5000 <= raw <= 8500 or humidity > 100:
        raise ValueError('Geçersiz ölçüm.')
    return {'temperature': raw / 100, 'humidity': humidity}


async def read():
    from bleak import BleakClient, BleakScanner
    radio = adapter()
    setup = sys.argv[1:] == ['setup']
    if setup:
        # Show only supported model names. Connect to the device the owner selects.
        devices = await BleakScanner.discover(timeout=15, adapter=radio)
        options = [dev for dev in devices if (dev.name or '').upper().startswith(
            ('MHO-C401', 'MHO_C401', 'LYWSD03MMC', 'MHO-C303', 'MHO_C303'))]
        for number, device in enumerate(options, 1):
            print(number, device.name, device.address)
        address = input('Listeden sıra numarası veya sensörün Bluetooth MAC adresi  ').strip().upper()
        if address.isdecimal() and 1 <= int(address) <= len(options):
            address = options[int(address)-1].address
        device = next((d for d in devices if d.address.upper() == address), None)
    else:
        address = json.loads(CONFIG.read_text())['address']
        device = await BleakScanner.find_device_by_address(address, timeout=20, adapter=radio)
    if device is None:
        raise ValueError('Kayıtlı sensör bulunamadı. Mesafeyi ve adaptörü kontrol et.')
    result = asyncio.get_running_loop().create_future()

    def notify(_, data):
        if not result.done():
            result.set_result(bytes(data))

    async with BleakClient(device, timeout=20, adapter=radio) as client:
        await client.start_notify(READING, notify)
        reading = decode(await asyncio.wait_for(result, timeout=35))
    subprocess.run(['/usr/bin/node', 'desk.cjs', 'sensor'], cwd=ROOT,
                   input=json.dumps(reading), text=True, check=True)
    if setup:
        CONFIG.write_text(json.dumps({'address': address}))
        print('İlk ölçüm kaydedildi.', reading)


if __name__ == '__main__':
    os.umask(0o077)
    try:
        asyncio.run(read())
    except Exception as exc:
        sys.exit(f'Ölçüm alınamadı ({type(exc).__name__}). BLE adaptörünü ve cihaz uyumluluğunu kontrol et. {exc}')
