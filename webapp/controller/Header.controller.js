sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment",
    "sap/ui/model/json/JSONModel"
], (Controller, MessageToast, MessageBox, Fragment, JSONModel) => {
    "use strict";

    
    // Main controller for the Header (Purchase Orders) page

    return Controller.extend("com.capgemini.scmm.z1140scmm.controller.Header", {
        onInit() {
              // Get the default OData v2 model configured in manifest.json (ZGW1140_SCMM_SRV)
            let oModel = this.getOwnerComponent().getModel();
            // Attach it to this view (as the default unnamed model)
            this.getView().setModel(oModel);
            // Attach it to this view (as the default unnamed model)
            const oViewModel = new JSONModel({
                dialogTitle: "",
                saveButtonText: "",
                isCreate: false
            });
            this.getView().setModel(oViewModel, "viewModel"); //   Set it as a named model "viewModel" to use in fragment bindings.


            oModel.read("/PurchaseOrderSet",{     //   Read data from the OData service
                 success: function(oData) {
                    MessageToast.show("Data loaded successfully"); //   Show success message
                    console.log("Purchase Header:", oData); 
                 },
                 error : function(oError) { //   Handle errors
                    MessageToast.show("Error loading data"); //   Show error message
                    console.log("Error:", oError); //   Log error details
                 }
            });  
        },
         // === Table selection handling ===
        onSelectionChange(oEvent) { 
            const oTable = this.byId("headerTable");
            const aSelectedItems = oTable.getSelectedItems();
            const bHasSelection = aSelectedItems.length > 0;
            const bSingleSelection = aSelectedItems.length === 1;
            this.byId("editButton").setEnabled(bSingleSelection);
            this.byId("deleteButton").setEnabled(bHasSelection);
        },
        onPress(oEvent){
            const oBindingContext = oEvent.getSource().getBindingContext();
            const sEbeln = oBindingContext.getProperty("Ebeln");
            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("Items",{
                Ebeln : sEbeln
            });
        },
        async onCreatePress() {
            this._openDialog(true, null);
        },
        async onEditPress() {
            const oTable = this.byId("headerTable");
            const aSelectedItems = oTable.getSelectedItems();
            if (aSelectedItems.length === 0) {
                MessageToast.show("Select a row to edit");
                return;
            }
            const oSelectedItem = aSelectedItems[0];
            const oBindingContext = oSelectedItem.getBindingContext();
            this._openDialog(false, oBindingContext);
        },
        onDeletePress() {
            const oTable = this.byId("headerTable");
            const aSelectedItems = oTable.getSelectedItems();
            
            if (aSelectedItems.length === 0) {
                MessageToast.show("Select row(s) to delete");
                return;
            }
            const iCount = aSelectedItems.length;
            const sMessage = iCount === 1 ? 
                `Are you sure you want to delete the selected Purchase Order?` :
                `Are you sure you want to delete ${iCount} selected Purchase Orders?`;
            
            MessageBox.confirm(sMessage, {
                title: "Confirm Deletion",
                onClose: (oAction) => {
                    if (oAction === MessageBox.Action.OK) {
                        this._deletePurchaseOrders(aSelectedItems);
                    }
                }
            });
        },
        async _openDialog(bIsCreate, oBindingContext) {
            const oViewModel = this.getView().getModel("viewModel");
            oViewModel.setProperty("/isCreate", bIsCreate);
            oViewModel.setProperty("/dialogTitle", bIsCreate ? "Create Purchase Order" : "Edit Purchase Order");
            oViewModel.setProperty("/saveButtonText", bIsCreate ? "Create" : "Update");
            
            if (!this._oDialog) {
                this._oDialog = await Fragment.load({
                    id: this.getView().getId(),
                    name: "com.capgemini.scmm.z1140scmm.view.fragments.CreateEditDialog",
                    controller: this
                });
                this.getView().addDependent(this._oDialog);
            }
            if (bIsCreate) {
                const oModel = this.getView().getModel();
                const oNewEntry = oModel.createEntry("/PurchaseOrderSet", {
                    properties: {
                        Ebeln: "",
                        Bukrs: "",
                        Bstyp: "",
                        Bsart: "",
                        Lifnr: "",
                        Ekorg: "",
                        Ekgrp: "",
                        Kdatb: "",
                        Kdate: ""
                    }
                });
                this._oDialog.setBindingContext(oNewEntry); // BINDING CONTEXT FOR NEW ENTRY
            } else {
                this._oDialog.setBindingContext(oBindingContext); // BINDING CONTEXT FOR EDITING ENTRY
            }
            
            this._oDialog.open();
        },
        onSavePress() {
            const oModel = this.getView().getModel();
            const oViewModel = this.getView().getModel("viewModel");
            const bIsCreate = oViewModel.getProperty("/isCreate");
            oModel.submitChanges({
                success: () => {
                    const sMessage = bIsCreate ? "Purchase Order created successfully" : "Purchase Order updated successfully";
                    MessageToast.show(sMessage);
                    this._oDialog.close();
                    
                },
                error: (oError) => {
                    const sMessage = bIsCreate ? "Failed to create Purchase Order" : "Failed to update Purchase Order";
                    MessageToast.show(sMessage);
                    console.error("Save Error:", oError);
                }
            });
        },
        onCancelPress() {
            const oModel = this.getView().getModel();
            if (oModel.hasPendingChanges()) {
                oModel.resetChanges();
            }
            
            this._oDialog.close();
        },
        _deletePurchaseOrders(aSelectedItems) {
            const oModel = this.getView().getModel();
            let iDeletedCount = 0;
            const iTotalCount = aSelectedItems.length;

            aSelectedItems.forEach(function(oItem) {
                const oBindingContext = oItem.getBindingContext();
                oModel.remove(oBindingContext.getPath(), {
                    success: () => {
                        iDeletedCount++;
                        if (iDeletedCount === iTotalCount) {
                            const sMessage = iTotalCount === 1 ? 
                                "Purchase Order deleted successfully" :
                                `${iTotalCount} Purchase Orders deleted successfully`;
                            MessageToast.show(sMessage);
                            this._refreshTable();
                        }
                    },
                    error: (oError) => {
                        MessageToast.show("Failed to delete Purchase Order");
                        console.error("Delete Error:", oError);
                    }
                });
            });
        },
    });
});