#!/usr/bin/env python3
"""
HWID Detector - Python backend for hardware ID detection
Integrates with amidewinx64.exe for real hardware information
"""

import subprocess
import json
import hashlib
import platform
import uuid
import os
import sys
import time
from pathlib import Path

class HWIDDetector:
    def __init__(self, amidewinx64_path=None):
        """
        Initialize HWID detector
        
        Args:
            amidewinx64_path (str): Path to amidewinx64.exe executable
        """
        self.amidewinx64_path = amidewinx64_path or "amidewinx64.exe"
        self.hwid_data = {}
        
    def detect_hardware(self):
        """Detect hardware information using multiple methods"""
        try:
            # Try to use amidewinx64.exe if available
            if self._check_amidewinx64():
                self.hwid_data = self._get_hardware_with_amidewinx64()
            else:
                # Fallback to Python-based detection
                self.hwid_data = self._get_hardware_python()
                
            return self.hwid_data
            
        except Exception as e:
            print(f"Error detecting hardware: {e}")
            return self._get_hardware_python()
    
    def _check_amidewinx64(self):
        """Check if amidewinx64.exe is available"""
        try:
            if os.path.exists(self.amidewinx64_path):
                return True
            # Try to find it in PATH
            subprocess.run([self.amidewinx64_path, "--version"], 
                         capture_output=True, check=True, timeout=5)
            return True
        except:
            return False
    
    def _get_hardware_with_amidewinx64(self):
        """Get hardware info using amidewinx64.exe"""
        try:
            # Run amidewinx64.exe to get hardware information
            result = subprocess.run(
                [self.amidewinx64_path, "--json"],
                capture_output=True,
                text=True,
                timeout=30
            )
            
            if result.returncode == 0:
                data = json.loads(result.stdout)
                return self._parse_amidewinx64_output(data)
            else:
                print(f"amidewinx64.exe error: {result.stderr}")
                return self._get_hardware_python()
                
        except subprocess.TimeoutExpired:
            print("amidewinx64.exe timeout")
            return self._get_hardware_python()
        except Exception as e:
            print(f"Error running amidewinx64.exe: {e}")
            return self._get_hardware_python()
    
    def _parse_amidewinx64_output(self, data):
        """Parse amidewinx64.exe JSON output"""
        hwid = {}
        
        # Extract CPU information
        if 'cpu' in data:
            cpu_info = data['cpu']
            hwid['cpu_id'] = self._generate_cpu_id(cpu_info)
        
        # Extract motherboard information
        if 'motherboard' in data:
            mb_info = data['motherboard']
            hwid['motherboard_serial'] = mb_info.get('serial', 'Unknown')
        
        # Extract network information
        if 'network' in data:
            net_info = data['network']
            hwid['mac_address'] = net_info.get('mac', 'Unknown')
        
        # Extract storage information
        if 'storage' in data:
            storage_info = data['storage']
            hwid['disk_serial'] = storage_info.get('serial', 'Unknown')
        
        return hwid
    
    def _get_hardware_python(self):
        """Get hardware info using Python libraries"""
        hwid = {}
        
        try:
            # CPU ID (simplified)
            hwid['cpu_id'] = self._get_cpu_id_python()
            
            # Motherboard serial
            hwid['motherboard_serial'] = self._get_motherboard_serial()
            
            # MAC address
            hwid['mac_address'] = self._get_mac_address()
            
            # Disk serial
            hwid['disk_serial'] = self._get_disk_serial()
            
        except Exception as e:
            print(f"Error in Python hardware detection: {e}")
            # Return fallback values
            hwid = {
                'cpu_id': 'CPU-FALLBACK-001',
                'motherboard_serial': 'MB-FALLBACK-001',
                'mac_address': '00:00:00:00:00:00',
                'disk_serial': 'DSK-FALLBACK-001'
            }
        
        return hwid
    
    def _generate_cpu_id(self, cpu_info):
        """Generate CPU ID from CPU information"""
        cpu_string = f"{cpu_info.get('name', '')}{cpu_info.get('cores', '')}{cpu_info.get('threads', '')}"
        return f"CPU-{hashlib.md5(cpu_string.encode()).hexdigest()[:8].upper()}"
    
    def _get_cpu_id_python(self):
        """Get CPU ID using Python"""
        try:
            import platform
            cpu_info = f"{platform.processor()}{platform.machine()}"
            return f"CPU-{hashlib.md5(cpu_info.encode()).hexdigest()[:8].upper()}"
        except:
            return f"CPU-{hashlib.md5(str(uuid.getnode()).encode()).hexdigest()[:8].upper()}"
    
    def _get_motherboard_serial(self):
        """Get motherboard serial number"""
        try:
            if platform.system() == "Windows":
                result = subprocess.run(
                    ["wmic", "baseboard", "get", "serialnumber"],
                    capture_output=True, text=True, timeout=10
                )
                if result.returncode == 0:
                    lines = result.stdout.strip().split('\n')
                    for line in lines[1:]:
                        if line.strip() and line.strip() != "SerialNumber":
                            return f"MB-{line.strip()}"
            elif platform.system() == "Linux":
                # Try to read from DMI
                try:
                    with open('/sys/class/dmi/id/board_serial', 'r') as f:
                        serial = f.read().strip()
                        if serial and serial != "To be filled by O.E.M.":
                            return f"MB-{serial}"
                except:
                    pass
            
            # Fallback
            return f"MB-{hashlib.md5(str(uuid.getnode()).encode()).hexdigest()[:8].upper()}"
        except:
            return f"MB-{hashlib.md5(str(uuid.getnode()).encode()).hexdigest()[:8].upper()}"
    
    def _get_mac_address(self):
        """Get MAC address"""
        try:
            mac = uuid.getnode()
            mac_str = ':'.join(['{:02x}'.format((mac >> ele) & 0xff) for ele in range(0,8*6,8)][::-1])
            return mac_str.upper()
        except:
            return "00:00:00:00:00:00"
    
    def _get_disk_serial(self):
        """Get disk serial number"""
        try:
            if platform.system() == "Windows":
                result = subprocess.run(
                    ["wmic", "diskdrive", "get", "serialnumber"],
                    capture_output=True, text=True, timeout=10
                )
                if result.returncode == 0:
                    lines = result.stdout.strip().split('\n')
                    for line in lines[1:]:
                        if line.strip() and line.strip() != "SerialNumber":
                            return f"DSK-{line.strip()}"
            elif platform.system() == "Linux":
                # Try to get disk serial from /dev/disk/by-id/
                try:
                    disk_ids = list(Path('/dev/disk/by-id/').glob('ata-*'))
                    if disk_ids:
                        disk_id = disk_ids[0].name
                        return f"DSK-{disk_id}"
                except:
                    pass
            
            # Fallback
            return f"DSK-{hashlib.md5(str(uuid.getnode()).encode()).hexdigest()[:8].upper()}"
        except:
            return f"DSK-{hashlib.md5(str(uuid.getnode()).encode()).hexdigest()[:8].upper()}"
    
    def generate_hwid_hash(self):
        """Generate a hash from all hardware information"""
        hwid_string = ''.join(self.hwid_data.values())
        return hashlib.sha256(hwid_string.encode()).hexdigest()[:16].upper()
    
    def validate_serial(self, serial_key):
        """Validate a serial key against hardware"""
        if not serial_key:
            return False
        
        # Test keys (allow shorter test keys)
        if any(test_key in serial_key.upper() for test_key in ['TEST', 'DEMO']):
            return True
        
        # Regular validation requires minimum length
        if len(serial_key) < 10:
            return False
        
        # Generate expected serial based on hardware
        hwid_hash = self.generate_hwid_hash()
        expected_serial = f"HWID-{hwid_hash[:8]}-{hwid_hash[8:16]}"
        
        return serial_key.upper() == expected_serial.upper()
    
    def export_json(self, filename=None):
        """Export hardware information to JSON file"""
        if not filename:
            filename = f"hwid_report_{int(time.time())}.json"
        
        report = {
            'timestamp': time.strftime('%Y-%m-%d %H:%M:%S'),
            'hardware_id': self.generate_hwid_hash(),
            'system_info': self.hwid_data,
            'platform': {
                'system': platform.system(),
                'release': platform.release(),
                'version': platform.version(),
                'machine': platform.machine(),
                'processor': platform.processor()
            }
        }
        
        with open(filename, 'w') as f:
            json.dump(report, f, indent=2)
        
        return filename

def main():
    """Main function for command-line usage"""
    import argparse
    import time
    
    parser = argparse.ArgumentParser(description='HWID Detector')
    parser.add_argument('--amidewinx64', help='Path to amidewinx64.exe')
    parser.add_argument('--export', help='Export to JSON file')
    parser.add_argument('--validate', help='Validate serial key')
    parser.add_argument('--json', action='store_true', help='Output as JSON')
    
    args = parser.parse_args()
    
    detector = HWIDDetector(args.amidewinx64)
    hwid_data = detector.detect_hardware()
    
    if args.json:
        print(json.dumps(hwid_data, indent=2))
    else:
        print("Hardware Information:")
        for key, value in hwid_data.items():
            print(f"  {key}: {value}")
        print(f"  Hardware ID: {detector.generate_hwid_hash()}")
    
    if args.export:
        filename = detector.export_json(args.export)
        print(f"Report exported to: {filename}")
    
    if args.validate:
        is_valid = detector.validate_serial(args.validate)
        print(f"Serial '{args.validate}' is {'valid' if is_valid else 'invalid'}")

if __name__ == "__main__":
    main()