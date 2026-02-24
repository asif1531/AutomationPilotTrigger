const cds = require('@sap/cds');
const axios = require('axios');

module.exports = cds.service.impl(async function () {
  const { Projects, ExcludedApps } = this.entities;

  this.on('triggerMassStop', async (req) => {
    try {
      // 1. Fetch all projects and exclusions from DB
      const allProjects = await SELECT.from(Projects);
      const excludedApps = await SELECT.from(ExcludedApps);

      // 2. Extract exclusion names into a Set for fast lookup
      const excludedNames = new Set(excludedApps.map(app => app.name.trim()));

      // 3. Comparison Logic: (Projects MINUS Exclusions)
      const finalStopList = allProjects
        .filter(project => {
          const name = project.name.trim();
          // Filter out if: in exclusion list OR already stopped OR is a db-deployer
          return !excludedNames.has(name) && 
                 project.state !== 'STOPPED' && 
                 !name.includes('db-deployer');
        })
        .map(project => ({
          name: project.name,
          state: project.state
        }));

      if (finalStopList.length === 0) {
        return "No apps left to stop after comparison.";
      }

      // 4. Prepare Payload with stringified objects
      const payload = {
        commandId: "examples-T001751R11:MassStopCfAppsInSpaceCloneExcludeListViaCAPM:1",
        inputValues: {
          // This will now look like: "[{"name":"app1","state":"STARTED"},...]"
          exclusionArray: JSON.stringify(finalStopList)
        }
      };

      console.log("=== FINAL FILTERED OBJECTS SENT TO AP ===");
      console.log(payload.inputValues.exclusionArray);

      // 5. Call Automation Pilot API
      const response = await axios.post(
        "https://amer.autopilot.cloud.sap/api/v1/executions",
        payload,
        {
          headers: { "Content-Type": "application/json" },
          auth: {
            username: "T001751R11-APKey",
            password: "!Yd1y+tbuPE%AS6fhbHa6Ha8y_fVIF"
          }
        }
      );

      return `Success: Sent ${finalStopList.length} apps to AP. ID: ${response.data.id}`;

    } catch (error) {
      console.error("Error:", error.response?.data || error.message);
      req.error(500, "Comparison or API call failed");
    }
  });
});