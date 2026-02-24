namespace autopilot.db;

using { cuid, managed } from '@sap/cds/common';

// All applications
entity Projects : cuid, managed {
    name  : String(255);
    state : String(50);
    resourceGroup:String(100);
}

// Applications that must be skipped by the automation
entity ExcludedApps : cuid, managed {
    name  : String(255);
    state : String(50);
    resourceGroup:String(100);
}