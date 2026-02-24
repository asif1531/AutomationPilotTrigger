using { autopilot.db as db } from '../db/data-model';

service AutomationService {

    // Standard CRUD endpoints for managing your lists
    entity Projects as projection on db.Projects;
    entity ExcludedApps as projection on db.ExcludedApps;

    /**
     * Action to compare Projects against Exclusions 
     * and trigger the Automation Pilot API.
     */
    action triggerMassStop() returns String;
}