#!/usr/bin/env python3
"""
Demo script for HWID Checker
Shows how to use the hardware detection and validation features
"""

import json
import time
from hwid_detector import HWIDDetector

def main():
    print("🔍 HWID Checker Demo")
    print("=" * 50)
    
    # Initialize detector
    detector = HWIDDetector()
    
    # Detect hardware
    print("📊 Detecting hardware information...")
    hwid_data = detector.detect_hardware()
    
    print("\n🖥️  Hardware Information:")
    print("-" * 30)
    for key, value in hwid_data.items():
        print(f"  {key.replace('_', ' ').title()}: {value}")
    
    # Generate hardware ID
    hwid_hash = detector.generate_hwid_hash()
    print(f"\n🔑 Hardware ID: {hwid_hash}")
    
    # Test serial validation
    print("\n🔐 Testing Serial Validation:")
    print("-" * 30)
    
    test_serials = [
        "TEST",
        "DEMO",
        "INVALID-123",
        f"HWID-{hwid_hash[:8]}-{hwid_hash[8:16]}",
        "TEST-123",
        "DEMO-456"
    ]
    
    for serial in test_serials:
        is_valid = detector.validate_serial(serial)
        status = "✅ Valid" if is_valid else "❌ Invalid"
        print(f"  {serial:<25} {status}")
    
    # Export report
    print("\n📄 Generating Report...")
    filename = detector.export_json()
    print(f"  Report saved to: {filename}")
    
    # Show report content
    print("\n📋 Report Preview:")
    print("-" * 30)
    with open(filename, 'r') as f:
        report = json.load(f)
        print(f"  Timestamp: {report['timestamp']}")
        print(f"  Hardware ID: {report['hardware_id']}")
        print(f"  Platform: {report['platform']['system']} {report['platform']['release']}")
    
    print("\n✨ Demo completed!")
    print("\nTo run the web interface:")
    print("  python3 server.py")
    print("  Then open http://localhost:8000 in your browser")

if __name__ == "__main__":
    main()