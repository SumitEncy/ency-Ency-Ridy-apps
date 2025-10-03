import 'package:better_localization/country_code/country_code.dart';
import 'package:rider_flutter/core/graphql/fragments/profile.fragment.graphql.dart';

extension PaymentGatewayProdX on Fragment$Profile {
  String get fullName => [firstName, lastName].nonNulls.isNotEmpty ? [firstName, lastName].nonNulls.join(' ') : '-';

  String get mobileNumberFormatted {
    if (countryIso?.isEmpty == false) {
      final country = CountryCode.parseByIso(countryIso!)!;
      final dialCode = country.e164CountryCode;
      final number = (mobileNumber.startsWith(dialCode)) ? mobileNumber.substring(dialCode.length) : mobileNumber;
      return '+$dialCode $number';
    } else {
      return "+$mobileNumber";
    }
  }

  String? get avatar {
    if (profileImageUrl != null) {
      return profileImageUrl;
    } else {
      return null;
    }
  }
}
