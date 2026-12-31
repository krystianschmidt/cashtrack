package de.krystianschmidt.cashtrack.account;

import com.fasterxml.jackson.annotation.JsonInclude;

/**
 * Tells the app what to show next.
 *
 * @param setup        only in the step TOTP_SETUP
 * @param user         only in the step DONE
 * @param recoveryCode only once, right after the setup
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
record SessionResponse(Step step, Setup setup, UserResponse user, String recoveryCode) {

    enum Step {
        PASSWORD, TOTP_SETUP, TOTP, DONE
    }

    /** The key for the authenticator app, to type in and as the content of a QR code. */
    record Setup(String key, String uri) {
    }

    record UserResponse(String username, String name, boolean admin) {
    }

    static SessionResponse signedOut() {
        return new SessionResponse(Step.PASSWORD, null, null, null);
    }

    /** @param newKey of the authenticator app that is to replace a lost one, or null */
    static SessionResponse secondStep(User user, byte[] newKey) {
        if (newKey == null && user.secondFactor().isConfirmed()) {
            return new SessionResponse(Step.TOTP, null, null, null);
        }
        byte[] key = newKey == null ? user.secondFactor().key() : newKey;
        Setup setup = new Setup(Base32.encode(key), Totp.uri(key, user.username()));
        return new SessionResponse(Step.TOTP_SETUP, setup, null, null);
    }

    static SessionResponse done(User user, String recoveryCode) {
        UserResponse response = new UserResponse(user.username(), user.name(), user.admin());
        return new SessionResponse(Step.DONE, null, response, recoveryCode);
    }
}
