sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (Controller, MessageToast, Filter, FilterOperator) => {
    "use strict";
    return Controller.extend("com.capgemini.scmm.z1140.scmm.controller.Items", {
       onInit(){
        const oRouter = this.getOwnerComponent().getRouter();
        oRouter.getRoute("Items").attachMatched(this.onRouteMatched, this);   
        },
        onRouteMatched(oEvent) {
            const sEbeln = oEvent.getParameter("arguments").Ebeln;
           const oModel = this.getView().getModel();

           const sHeaderPath = "/PurchaseOrderSet('"+ sEbeln +"')";
           this.getView().bindElement({path : sHeaderPath});

            oModel.read("/PurchaseItemSet", {
                success: (res)=>{
                    const oData = res.results
                    const filteredArray = oData.filter(items => items.Ebeln === sEbeln)
                    console.log(filteredArray)
                    const oModel2 = new sap.ui.model.json.JSONModel(filteredArray)
                    this.getView().setModel(oModel2, "filteredArray");
                    const oTable = this.byId("itemsTable")
                    oTable.bindItems({
                        path: "filteredArray>/",
                        template: this.byId("itemsColumnListItems")
                    })
                },
                error:()=>{
                    alert("an error")
                }
            })
            const oTable = this.getView().byId("itemsTable");
            const oBinding = oTable.getBinding("items");
            this.getView().byId("itemsPage").setTitle("Purchase Items - " + sEbeln);
        },
        onNavBack() {
            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteHeader");
        },
onPress: function (oEvent) {
    var oItem = oEvent.getSource();
    var oContext = oItem.getBindingContext("filteredArray");

    sap.ui.getCore().setModel(new sap.ui.model.Context(oContext.getModel(), oContext.getPath()), "SelectedItem");
    var sMfrnr = oContext.getProperty("Mfrnr"); 
    this.getOwnerComponent().getRouter().navTo("Supplier", {
        Lifnr: sMfrnr 
    });
}
    });
});