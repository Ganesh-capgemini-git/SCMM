sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History"
], function (Controller, History) {
    "use strict";
    return Controller.extend("com.capgemini.scmm.z1140scmm.controller.Supplier", {

        onInit: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("Supplier").attachPatternMatched(this._onObjectMatched, this);
        },

        _onObjectMatched: function (oEvent) {
            var sMfrnr = oEvent.getParameter("arguments").Lifnr; 
            var sPath = "/SupplierMasterSet('" + sMfrnr + "')"; 
            this.getView().bindElement({ path: sPath });
        },
onNavBack: function () {
    var oHistory = sap.ui.core.routing.History.getInstance();
    var sPreviousHash = oHistory.getPreviousHash();

    if (sPreviousHash !== undefined) {
        window.history.go(-1);
    } else {
        
        this.getOwnerComponent().getRouter().navTo("RouteHeader", {}, true);
    }
}    
    });
});