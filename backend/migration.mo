import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";

module {
  type BusinessProfile = {
    name : Text;
    logo : Text;
    address : Text;
    owner : Principal;
  };

  type OldActor = {
    // All other fields from your original actor
  };

  type NewActor = {
    // All other fields from your updated actor
    businessProfiles : Map.Map<Text, List.List<BusinessProfile>>;
  };

  public func run(old : OldActor) : NewActor {
    // Initialize empty businessProfiles in new state
    { old with businessProfiles = Map.empty<Text, List.List<BusinessProfile>>() };
  };
};
