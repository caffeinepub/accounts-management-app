import Text "mo:core/Text";
import Time "mo:core/Time";
import List "mo:core/List";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Int "mo:core/Int";
import Float "mo:core/Float";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";

import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import Migration "migration";

(with migration = Migration.run)
actor {
  module PurchaseOrder {
    public type Status = {
      #pending;
      #approved;
      #rejected;
    };
    public func compare(p1 : PurchaseOrder, p2 : PurchaseOrder) : Order.Order {
      Text.compare(p1.number, p2.number);
    };
  };

  module WorkOrder {
    public type Status = {
      #pending;
      #approved;
      #rejected;
    };
    public func compare(w1 : WorkOrder, w2 : WorkOrder) : Order.Order {
      Text.compare(w1.number, w2.number);
    };
  };

  module BillVoucher {
    public type Status = {
      #pending;
      #approved;
      #rejected;
    };
    public func compare(b1 : BillVoucher, b2 : BillVoucher) : Order.Order {
      Text.compare(b1.number, b2.number);
    };
  };

  module PaymentOrder {
    public type Status = {
      #pending;
      #approved;
      #rejected;
    };
    public func compare(p1 : PaymentOrder, p2 : PaymentOrder) : Order.Order {
      Text.compare(p1.number, p2.number);
    };
  };

  module Notification {
    public type Kind = {
      #purchaseOrder;
      #workOrder;
      #billVoucher;
      #paymentOrder;
    };
    public func compare(n1 : Notification, n2 : Notification) : Order.Order {
      Int.compare(n2.timestamp, n1.timestamp);
    };
  };

  var purchaseOrderCounter = 1;
  var workOrderCounter = 1;
  var billVoucherCounter = 1;
  var paymentOrderCounter = 1;
  var notificationCounter = 1;

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User profile type
  public type UserProfile = {
    name : Text;
    email : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get their profile");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  type PurchaseOrder = {
    number : Text;
    vendor : Text;
    item : Text;
    price : Float;
    quantity : Int;
    unit : Text;
    total : Float;
    description : Text;
    user : Principal;
    timestamp : Time.Time;
    status : PurchaseOrder.Status;
    statusNumber : Text;
    statusDescription : Text;
  };

  let purchaseOrders = Map.empty<Text, PurchaseOrder>();

  type WorkOrder = {
    number : Text;
    vendor : Text;
    item : Text;
    price : Float;
    quantity : Int;
    unit : Text;
    total : Float;
    description : Text;
    user : Principal;
    timestamp : Time.Time;
    status : WorkOrder.Status;
    statusNumber : Text;
    statusDescription : Text;
  };

  let workOrders = Map.empty<Text, WorkOrder>();

  type BillVoucher = {
    number : Text;
    kind : Text;
    reference : Text;
    user : Principal;
    timestamp : Time.Time;
    status : BillVoucher.Status;
    statusNumber : Text;
    statusDescription : Text;
    content : Text;
  };

  let billVouchers = Map.empty<Text, BillVoucher>();

  type PaymentOrder = {
    number : Text;
    billVoucher : Text;
    amount : Float;
    description : Text;
    user : Principal;
    timestamp : Time.Time;
    status : PaymentOrder.Status;
    statusNumber : Text;
    statusDescription : Text;
  };

  let paymentOrders = Map.empty<Text, PaymentOrder>();

  type Notification = {
    id : Text;
    recipient : Principal;
    timestamp : Time.Time;
    message : Text;
    read : Bool;
    kind : Notification.Kind;
  };

  let notifications = Map.empty<Text, Notification>();

  // Business profile type
  public type BusinessProfile = {
    name : Text;
    logo : Text;
    address : Text;
    owner : Principal;
  };

  let businessProfiles = Map.empty<Text, List.List<BusinessProfile>>();

  func filterByUserIter<T>(data : Map.Map<Text, T>, user : Principal, getUser : T -> Principal) : Iter.Iter<T> {
    data.values().filter(
      func(record) {
        getUser(record) == user;
      }
    );
  };

  func filterByUser<T>(data : Map.Map<Text, T>, user : Principal, getUser : T -> Principal) : List.List<T> {
    let list = List.empty<T>();
    for (record in filterByUserIter(data, user, getUser)) {
      list.add(record);
    };
    list;
  };

  func pad(number : Int, length : Int) : Text {
    var numText = number.toText();
    while (numText.size() < length) {
      numText := "0" # numText;
    };
    numText;
  };

  // ========== Purchase Order Functions ==========

  public shared ({ caller }) func createPurchaseOrder(
    vendor : Text,
    item : Text,
    price : Float,
    quantity : Int,
    unit : Text,
    description : Text,
  ) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create purchase orders");
    };
    let number = "PO-" # pad(purchaseOrderCounter, 4);
    let order : PurchaseOrder = {
      number;
      vendor;
      item;
      price;
      quantity;
      unit;
      total = price * quantity.toFloat();
      description;
      user = caller;
      timestamp = Time.now();
      status = #pending;
      statusNumber = "";
      statusDescription = "";
    };
    purchaseOrders.add(number, order);
    purchaseOrderCounter += 1;
    createNotification(#purchaseOrder, "Purchase Order Created: " # number, caller);
    number;
  };

  public query ({ caller }) func getPurchaseOrdersByUser(user : Principal) : async [PurchaseOrder] {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own purchase orders");
    };
    let userOrders = filterByUser(purchaseOrders, user, func(po) { po.user });
    userOrders.toArray().sort(PurchaseOrder.compare);
  };

  public query ({ caller }) func getAllPurchaseOrders() : async [PurchaseOrder] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all purchase orders");
    };
    purchaseOrders.values().toArray().sort(PurchaseOrder.compare);
  };

  public shared ({ caller }) func approvePurchaseOrder(number : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can approve purchase orders");
    };
    switch (purchaseOrders.get(number)) {
      case (null) {};
      case (?order) {
        let updatedOrder = { order with status = #approved; statusNumber = "PO-APPR-" # pad(purchaseOrderCounter, 4) };
        purchaseOrders.add(number, updatedOrder);
        createNotification(#purchaseOrder, "Purchase Order Approved: " # number, caller);
      };
    };
  };

  public shared ({ caller }) func rejectPurchaseOrder(number : Text, description : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can reject purchase orders");
    };
    switch (purchaseOrders.get(number)) {
      case (null) {};
      case (?order) {
        let updatedOrder = { order with status = #rejected; statusNumber = "PO-REJ-" # pad(purchaseOrderCounter, 4); statusDescription = description };
        purchaseOrders.add(number, updatedOrder);
        createNotification(#purchaseOrder, "Purchase Order Rejected: " # number, caller);
      };
    };
  };

  // ========== Work Order Functions ==========

  public shared ({ caller }) func createWorkOrder(
    vendor : Text,
    item : Text,
    price : Float,
    quantity : Int,
    unit : Text,
    description : Text,
  ) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create work orders");
    };
    let number = "WO-" # pad(workOrderCounter, 4);
    let order : WorkOrder = {
      number;
      vendor;
      item;
      price;
      quantity;
      unit;
      total = price * quantity.toFloat();
      description;
      user = caller;
      timestamp = Time.now();
      status = #pending;
      statusNumber = "";
      statusDescription = "";
    };
    workOrders.add(number, order);
    workOrderCounter += 1;
    createNotification(#workOrder, "Work Order Created: " # number, caller);
    number;
  };

  public query ({ caller }) func getWorkOrdersByUser(user : Principal) : async [WorkOrder] {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own work orders");
    };
    let userOrders = filterByUser(workOrders, user, func(wo) { wo.user });
    userOrders.toArray().sort(WorkOrder.compare);
  };

  public query ({ caller }) func getAllWorkOrders() : async [WorkOrder] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all work orders");
    };
    workOrders.values().toArray().sort(WorkOrder.compare);
  };

  public shared ({ caller }) func approveWorkOrder(number : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can approve work orders");
    };
    switch (workOrders.get(number)) {
      case (null) {};
      case (?order) {
        let updatedOrder = { order with status = #approved; statusNumber = "WO-APPR-" # pad(workOrderCounter, 4) };
        workOrders.add(number, updatedOrder);
        createNotification(#workOrder, "Work Order Approved: " # number, caller);
      };
    };
  };

  public shared ({ caller }) func rejectWorkOrder(number : Text, description : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can reject work orders");
    };
    switch (workOrders.get(number)) {
      case (null) {};
      case (?order) {
        let updatedOrder = { order with status = #rejected; statusNumber = "WO-REJ-" # pad(workOrderCounter, 4); statusDescription = description };
        workOrders.add(number, updatedOrder);
        createNotification(#workOrder, "Work Order Rejected: " # number, caller);
      };
    };
  };

  // ========== Bill/Voucher Functions ==========

  public shared ({ caller }) func submitBillVoucher(
    kind : Text,
    reference : Text,
    content : Text,
  ) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit bill/vouchers");
    };
    let number = "BILL-" # pad(billVoucherCounter, 4);
    let bill : BillVoucher = {
      number;
      kind;
      reference;
      user = caller;
      timestamp = Time.now();
      status = #pending;
      statusNumber = "";
      statusDescription = "";
      content;
    };
    billVouchers.add(number, bill);
    billVoucherCounter += 1;
    createNotification(#billVoucher, "Bill/Voucher Submitted: " # number, caller);
    number;
  };

  public query ({ caller }) func getBillVouchersByUser(user : Principal) : async [BillVoucher] {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own bill/vouchers");
    };
    let userBills = filterByUser(billVouchers, user, func(bv) { bv.user });
    userBills.toArray().sort();
  };

  public query ({ caller }) func getAllBillVouchers() : async [BillVoucher] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all bill/vouchers");
    };
    billVouchers.values().toArray().sort();
  };

  public shared ({ caller }) func approveBillVoucher(number : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can approve bill/vouchers");
    };
    switch (billVouchers.get(number)) {
      case (null) {};
      case (?bill) {
        let updatedBill = { bill with status = #approved; statusNumber = "BILL-APPR-" # pad(billVoucherCounter, 4) };
        billVouchers.add(number, updatedBill);
        createNotification(#billVoucher, "Bill/Voucher Approved: " # number, caller);
      };
    };
  };

  public shared ({ caller }) func rejectBillVoucher(number : Text, description : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can reject bill/vouchers");
    };
    switch (billVouchers.get(number)) {
      case (null) {};
      case (?bill) {
        let updatedBill = { bill with status = #rejected; statusNumber = "BILL-REJ-" # pad(billVoucherCounter, 4); statusDescription = description };
        billVouchers.add(number, updatedBill);
        createNotification(#billVoucher, "Bill/Voucher Rejected: " # number, caller);
      };
    };
  };

  // ========== Payment Order Functions ==========

  public shared ({ caller }) func createPaymentOrder(
    billVoucher : Text,
    amount : Float,
    description : Text,
  ) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create payment orders");
    };
    let number = "PAY-" # pad(paymentOrderCounter, 4);
    let payment : PaymentOrder = {
      number;
      billVoucher;
      amount;
      description;
      user = caller;
      timestamp = Time.now();
      status = #pending;
      statusNumber = "";
      statusDescription = "";
    };
    paymentOrders.add(number, payment);
    paymentOrderCounter += 1;
    createNotification(#paymentOrder, "Payment Order Created: " # number, caller);
    number;
  };

  public query ({ caller }) func getPaymentOrdersByUser(user : Principal) : async [PaymentOrder] {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own payment orders");
    };
    let userPayments = filterByUser(paymentOrders, user, func(po) { po.user });
    userPayments.toArray().sort();
  };

  public query ({ caller }) func getAllPaymentOrders() : async [PaymentOrder] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all payment orders");
    };
    paymentOrders.values().toArray().sort();
  };

  public shared ({ caller }) func approvePaymentOrder(number : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can approve payment orders");
    };
    switch (paymentOrders.get(number)) {
      case (null) {};
      case (?order) {
        let updatedOrder = { order with status = #approved; statusNumber = "PAY-APPR-" # pad(paymentOrderCounter, 4) };
        paymentOrders.add(number, updatedOrder);
        createNotification(#paymentOrder, "Payment Order Approved: " # number, caller);
      };
    };
  };

  public shared ({ caller }) func rejectPaymentOrder(number : Text, description : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can reject payment orders");
    };
    switch (paymentOrders.get(number)) {
      case (null) {};
      case (?order) {
        let updatedOrder = { order with status = #rejected; statusNumber = "PAY-REJ-" # pad(paymentOrderCounter, 4); statusDescription = description };
        paymentOrders.add(number, updatedOrder);
        createNotification(#paymentOrder, "Payment Order Rejected: " # number, caller);
      };
    };
  };

  // ========== Notification Functions ==========

  func createNotification(kind : Notification.Kind, message : Text, recipient : Principal) {
    let notification : Notification = {
      id = notificationCounter.toText();
      recipient = recipient;
      timestamp = Time.now();
      message;
      read = false;
      kind;
    };
    notifications.add(notificationCounter.toText(), notification);
    notificationCounter += 1;
  };

  public query ({ caller }) func getUnreadNotifications() : async [Notification] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view notifications");
    };
    notifications.values().filter(func(n) { not n.read and n.recipient == caller }).toArray();
  };

  public query ({ caller }) func getAllNotifications() : async [Notification] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view notifications");
    };
    notifications.values().filter(func(n) { n.recipient == caller }).toArray();
  };

  public shared ({ caller }) func markNotificationRead(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark notifications as read");
    };
    switch (notifications.get(id)) {
      case (null) {};
      case (?notification) {
        if (notification.recipient == caller or AccessControl.isAdmin(accessControlState, caller)) {
          let updatedNotification = { notification with read = true };
          notifications.add(id, updatedNotification);
        };
      };
    };
  };

  public shared ({ caller }) func markAllNotificationsRead() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark notifications as read");
    };
    for ((id, notification) in notifications.entries()) {
      if (notification.recipient == caller) {
        let updatedNotification = { notification with read = true };
        notifications.add(id, updatedNotification);
      };
    };
  };

  // ========== Business Profiles Module ==========
  public type BusinessProfileInput = {
    name : Text;
    logo : Text;
    address : Text;
  };

  public shared ({ caller }) func createBusinessProfile(profileInput : BusinessProfileInput) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create business profiles");
    };

    let profile : BusinessProfile = {
      name = profileInput.name;
      logo = profileInput.logo;
      address = profileInput.address;
      owner = caller;
    };

    let existingProfiles = switch (businessProfiles.get(caller.toText())) {
      case (null) { List.empty<BusinessProfile>() };
      case (?profiles) { profiles };
    };

    existingProfiles.add(profile);
    businessProfiles.add(caller.toText(), existingProfiles);
    profile.name;
  };

  public shared ({ caller }) func updateBusinessProfile(name : Text, updatedProfileInput : BusinessProfileInput) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update business profiles");
    };

    switch (businessProfiles.get(caller.toText())) {
      case (null) { Runtime.trap("No profiles found for this user") };
      case (?profiles) {
        let entries = profiles.toArray();
        let matchingProfile = entries.find(func(p) { p.name == name and p.owner == caller });

        switch (matchingProfile) {
          case (null) {
            Runtime.trap("No profile found with that name for this user");
          };
          case (?_) {
            let updatedProfiles = profiles.map<BusinessProfile, BusinessProfile>(
              func(profile) {
                if (profile.name == name and profile.owner == caller) {
                  {
                    name = updatedProfileInput.name;
                    logo = updatedProfileInput.logo;
                    address = updatedProfileInput.address;
                    owner = caller;
                  };
                } else {
                  profile;
                };
              }
            );
            businessProfiles.add(caller.toText(), updatedProfiles);
          };
        };
      };
    };
  };

  public shared ({ caller }) func deleteBusinessProfile(name : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete business profiles");
    };

    switch (businessProfiles.get(caller.toText())) {
      case (null) { Runtime.trap("No profiles found for this user") };
      case (?profiles) {
        let oldSize = profiles.size();
        let updatedProfiles = profiles.filter(
          func(profile) {
            not (profile.name == name and profile.owner == caller);
          }
        );
        if (updatedProfiles.size() < oldSize) {
          businessProfiles.add(caller.toText(), updatedProfiles);
        } else {
          Runtime.trap("No profile found with that name for this user");
        };
      };
    };
  };

  public query ({ caller }) func getBusinessProfilesByCaller() : async [BusinessProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get their business profiles");
    };
    switch (businessProfiles.get(caller.toText())) {
      case (null) { [] };
      case (?profiles) { profiles.toArray() };
    };
  };

  public query ({ caller }) func getBusinessProfilesByUser(user : Principal) : async [BusinessProfile] {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own business profiles");
    };
    switch (businessProfiles.get(user.toText())) {
      case (null) { [] };
      case (?profiles) { profiles.toArray() };
    };
  };

  public query ({ caller }) func getAllBusinessProfiles() : async [BusinessProfile] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all business profiles");
    };

    var allProfiles : [BusinessProfile] = [];

    for ((_, profiles) in businessProfiles.entries()) {
      allProfiles := allProfiles.concat(profiles.toArray());
    };
    allProfiles;
  };
};
