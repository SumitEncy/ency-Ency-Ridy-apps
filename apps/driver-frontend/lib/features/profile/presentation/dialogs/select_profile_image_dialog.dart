import 'package:driver_flutter/core/blocs/auth_bloc.dart';
import 'package:flutter/material.dart';
import 'package:flutter_common/core/presentation/buttons/app_primary_button.dart';
import 'package:flutter_common/core/presentation/responsive_dialog/app_responsive_dialog.dart';
import 'package:ionicons/ionicons.dart';
import 'package:driver_flutter/config/locator/locator.dart';
import 'package:driver_flutter/core/datasources/upload_datasource.dart';
import 'package:driver_flutter/core/extensions/extensions.dart';
import 'package:flutter_common/core/presentation/upload_image_field.dart';

class SelectProfileImageDialog extends StatefulWidget {
  const SelectProfileImageDialog({super.key});

  @override
  State<SelectProfileImageDialog> createState() => _SelectProfileImageDialogState();
}

class _SelectProfileImageDialogState extends State<SelectProfileImageDialog> {
  String? avatarLocalPath;
  String? avatarRemoteUrlPath;
  final GlobalKey<FormState> formKey = GlobalKey<FormState>();
  bool isSaving = false;

  @override
  void initState() {
    avatarRemoteUrlPath = locator<AuthBloc>().state.profile?.profileImageUrl;
    super.initState();
  }

  @override
  Widget build(BuildContext context) {
    return AppResponsiveDialog(
      type: context.responsive(DialogType.bottomSheet, xl: DialogType.dialog),
      header: (Ionicons.person_circle, context.translate.selectProfileImage, null),
      primaryButton: AppPrimaryButton(
        isDisabled: isSaving || avatarLocalPath == null,
        onPressed: () async {
          formKey.currentState?.save();
          setState(() {
            isSaving = true;
          });
          await locator<UploadDatasource>().uploadProfilePicture(avatarLocalPath!);
          setState(() {
            isSaving = false;
          });
        },
        child: Text(context.translate.saveChanges),
      ),
      child: Form(
        key: formKey,
        child: UploadImageField<String>(
          initialValue: avatarLocalPath ?? avatarRemoteUrlPath,
          onSaved: (newValue) => avatarLocalPath = newValue,
          uploadButtonText: context.translate.uploadImage,
          fileUploader: (path) async {
            setState(() {
              avatarLocalPath = path;
            });
            return (await locator<UploadDatasource>().uploadProfilePicture(path)).address;
          },
          displayValue: (media) => media,
        ),
      ),
    );
  }
}
