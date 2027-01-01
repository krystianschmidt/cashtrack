package de.krystianschmidt.cashtrack.account;

import static org.springframework.security.core.authority.FactorGrantedAuthority.PASSWORD_AUTHORITY;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authorization.AuthorizationManagerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.FactorGrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextImpl;
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy;
import org.springframework.security.web.authentication.session.CompositeSessionAuthenticationStrategy;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfAuthenticationStrategy;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.session.FindByIndexNameSessionRepository;
import org.springframework.session.Session;
import org.springframework.stereotype.Component;

/** Keeps in the session how far a user has got with signing in. */
@Component
class SignIn {

    static final String TOTP_AUTHORITY = "FACTOR_TOTP";
    /** How long a user stays signed in. The cookie of the session has the same limit. */
    static final Duration VALIDITY = Duration.ofDays(30);
    private static final Duration TIME_FOR_SECOND_STEP = Duration.ofMinutes(10);

    private final AuthorizationManagerFactory<Object> bothFactors;
    private final FindByIndexNameSessionRepository<? extends Session> sessions;
    private final SessionAuthenticationStrategy renewIds;
    private final SecurityContextRepository securityContexts = new HttpSessionSecurityContextRepository();

    SignIn(AuthorizationManagerFactory<Object> bothFactors,
            FindByIndexNameSessionRepository<? extends Session> sessions, CsrfTokenRepository csrfTokens) {
        this.bothFactors = bothFactors;
        this.sessions = sessions;

        CsrfTokenRequestAttributeHandler sendNewToken = new CsrfTokenRequestAttributeHandler();
        sendNewToken.setCsrfRequestAttributeName(null);
        CsrfAuthenticationStrategy renewCsrfToken = new CsrfAuthenticationStrategy(csrfTokens);
        renewCsrfToken.setRequestHandler(sendNewToken);
        renewIds = new CompositeSessionAuthenticationStrategy(
                List.of(new ChangeSessionIdAuthenticationStrategy(), renewCsrfToken));
    }

    void passwordAccepted(User user, HttpServletRequest request, HttpServletResponse response) {
        askForCode(user, null, request, response);
    }

    /**
     * The user now sets up a new authenticator app. Its key stays in this session until then, so that nobody else
     * who knows the password gets to see it.
     */
    void recoveryCodeAccepted(User user, byte[] encryptedNewKey, HttpServletRequest request,
            HttpServletResponse response) {
        askForCode(user, encryptedNewKey, request, response);
    }

    /** The key of the authenticator app that is to replace a lost one, or null. */
    static byte[] encryptedNewKey(Authentication authentication) {
        return (byte[]) authentication.getDetails();
    }

    void complete(User user, HttpServletRequest request, HttpServletResponse response) {
        List<GrantedAuthority> authorities = new ArrayList<>();
        authorities.add(FactorGrantedAuthority.fromAuthority(PASSWORD_AUTHORITY));
        authorities.add(FactorGrantedAuthority.fromAuthority(TOTP_AUTHORITY));
        if (user.admin()) {
            authorities.add(new SimpleGrantedAuthority("ROLE_ADMIN"));
        }
        save(user, authorities, null, VALIDITY, request, response);
    }

    /** One of them could be on a lost phone. This session gets a new ID, in case someone has copied its cookie. */
    void endOtherSessions(CurrentUser user, HttpServletRequest request) {
        String thisSession = request.getSession().getId();
        sessions.findByPrincipalName(user.getName()).keySet().stream()
                .filter(id -> !id.equals(thisSession))
                .forEach(sessions::deleteById);
        request.changeSessionId();
    }

    boolean isComplete(Authentication authentication) {
        return bothFactors.authenticated().authorize(() -> authentication, null).isGranted();
    }

    private void askForCode(User user, byte[] encryptedNewKey, HttpServletRequest request,
            HttpServletResponse response) {
        save(user, List.of(FactorGrantedAuthority.fromAuthority(PASSWORD_AUTHORITY)), encryptedNewKey,
                TIME_FOR_SECOND_STEP, request, response);
    }

    private void save(User user, List<GrantedAuthority> authorities, byte[] encryptedNewKey, Duration timeout,
            HttpServletRequest request, HttpServletResponse response) {
        UsernamePasswordAuthenticationToken authentication = UsernamePasswordAuthenticationToken.authenticated(
                new CurrentUser(user.id()), null, authorities);
        authentication.setDetails(encryptedNewKey);
        renewIds.onAuthentication(authentication, request, response);
        securityContexts.saveContext(new SecurityContextImpl(authentication), request, response);
        request.getSession().setMaxInactiveInterval((int) timeout.toSeconds());
    }
}
