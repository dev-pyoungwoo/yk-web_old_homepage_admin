package com.yk.brand.app.api.naver_works;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.yk.brand.app.api.naver_works.core.NaverWorksApiConfig;
import com.yk.brand.app.api.naver_works.core.NaverWorksCallService;
import com.yk.brand.app.api.naver_works.core.NaverWorksRegistryService;
import com.yk.brand.app.api.naver_works.core.NaverWorksType;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;


@Service
@RequiredArgsConstructor
public class NaverWorksService {
    private static final ExecutorService executor = Executors.newFixedThreadPool(10);
    private final ObjectMapper objectMapper;
    private final RestClient restClient = RestClient.builder().build();
    private NaverWorksCallService naverWorksCallService;

    @PostConstruct
    public void init() {
        NaverWorksRegistryService registry = new NaverWorksRegistryService();
        getMainConfig(registry);
        getPlanningTeamConfig(registry);

        naverWorksCallService = new NaverWorksCallService(registry, this.objectMapper);
    }

    // 기획 Naver API Config
    private void getPlanningTeamConfig(NaverWorksRegistryService registry) {
        registry.add(NaverWorksType.PLANNING_TEAM ,NaverWorksApiConfig.builder()
                .clientId("D3bIRFfO65UUYPpbJ7j0")
                .clientSecret("bhAa7tciUU")
                .serviceAccount("ja1ok.serviceaccount@ykp.kr")
                .scope("bot.message bot bot.read")
                .botId("9145814")
                .privateKeyPem("""
                        -----BEGIN PRIVATE KEY-----
                        MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC9LPp7P/X+sOv/
                        NhymknBu+paeAjRyj4KlOufdSr84IQHamrFlqFOKiRZ4nJsIz5mBEeI8Jgzl4N18
                        jb44om0QWzSnMLAIneifqtRAFduWMXAqHpP1cgypvWYlA/3/UbSJCz89h1+xSy/o
                        MDQzgKWOx+tFwCAmbaBb60u9nrm8MjRsEabA0OJNjnzzBVGbqGjgWzq2wFkWeZyo
                        iYMfK1yeK+EXXGdf8p310v+X2U1Gw/m7AY1pAoB7486fkKLXHAVVWkVRSZL7I4BB
                        1FFktooNi6Unk19UkzaTJQw86q0e30qGnQLpSA9oMFLcx6wQBKkFN4NwHw1fM4u1
                        axG3w6/dAgMBAAECggEAEBRbJA+/NotOO+6bB9OJp/03wS15zMUC+01i+O3KDBjO
                        IgklC/l/RFa7qLvS97BBoXVmL+uiDAYNfXFE2mZ/87R06MMcK1dUtwGbsejJtd30
                        5TedJu8vQVw+auYIeGO2/zEMCoxPp2+3Hjq+rSQBrn2ys0aN1QZba4S39uGfcu4B
                        /CMAZCYT8vu7zILNjs35H6uuJ8DTT4x/EYIVLg+fW4DEvIjnFGDfI7vFCGD0aXv9
                        h/LT9GHtJwDpcy872klCOrSLDzwhZY/WFuVM0JOLnjZNmWJuOEne/lv25eotlJHd
                        lBB5xEH3jfMCiCfT/juyIpLwRYMP3jQGSCYWLCvMkQKBgQDuTuq8nzMCRGekCx7B
                        AkBycWHVmCaPaeTzJsRvPDtaTLpVAMfcUi7vFB28B+YVPtvtkOyPsZYFyy5cbRRi
                        xTydVNdx7qgI8jUe7H0jYrBY4EEQKoFtKKxmamR7vM7PWEHkui8DX8bCQPE0V7o9
                        j7zw6+tPRCYB/X/R1GH7pNTBdQKBgQDLOEo1MbPuAPCsuwUB/d2FuAfm+OraFhr8
                        u9Qqa+WI5UeINsQr9QTk963r8I0LYxafpCYLm883BdEo8DUzM3wSIlhrNl3FPafI
                        xT/Y4SA3qvxTsusKA0WhkmKGoBdLO4fEs6I8Qfx5HUtGikZjQw69Qaq+P/6WdNkL
                        GVaNzSw/yQKBgQCid5sBTWfxO8GMzSgCXg6h9zrD7B8d1wwH2X5Cd8XfIkBGg2m+
                        gykMRaKf9qKeCWTW6d7deCzXdlX9HUCwtddFS/o16ocU0kv08TW/UiD39qtk4hWq
                        3ffrOs2WrnowUfNahLRYkItpE+1dyhFmtwARIEYknEltQe5Kl4jVjuKdoQKBgDMP
                        wr2Y7n/n5pFQMJLuicG2mu2zL7d6hG9qdoXuNG9wRMf6EtKEryUlAqNc/uOUkzOr
                        mA+kp61IneRubr+duRgJXzQZJfiQZF8zCLbi4ih6owoY06vhZJaTZIQ1J4U0wQlw
                        pVwErH52GNrxlXwNdl+hZ1iEVeDSHVMHm9Lnca3ZAoGBAJMdrfoYumpuZCPY7vh8
                        /aYa85Dfhz33saLx8tNEUuIgyBcigHEW2jSLHybdsQ3cODyB8ab9oxQEFmC2+mO/
                        eMnnYVUsvrmJtvUzlAFMj4qGtuCj7Nwa6UslfyKUYKeT8rbZg0jCQIynqK9vqftS
                        8avsmqakkRL2Ygt588OoGs8j
                        -----END PRIVATE KEY-----
                        """).build());
    }

    // 본사 Naver API Config
    private void getMainConfig(NaverWorksRegistryService registry) {
        registry.add(NaverWorksType.MAIN_OFFICE ,NaverWorksApiConfig.builder()
                .clientId("RLlM0YK75QMlIwvwKrL6")
                .clientSecret("U7Zogu_ITZ")
                .serviceAccount("6er29.serviceaccount@yklaw.net")
                .scope("bot.message bot bot.read")
                .botId("9668188")
                .privateKeyPem("""
                        -----BEGIN PRIVATE KEY-----
                        MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQCk78MVn3dOS2Gg
                        YnR0FLZpqX1dmjwzkb7gv24G2plJP5r6xp1yvruJb9e12wDor0P5VF7JV3BDshTK
                        gkpjC4LkyOQRdpnKzsHQEnEm3OPhuJjn6hBX8wC1P3n3CowydEWP+4fNWA/Zpyi1
                        9TPlqZ8sanSTFZcqC4J6rIhqPOl8oXaUuNkd2XFJUpgn7iGt2i1e8MSTJu37fZRh
                        I+RumgzhAz39NYmzVywumHhDg76JO8wtvMiFizwihO9JbP27qnm8HpfwUqHpp+b0
                        xnjnbjs0c+9bv5M7rh74WFPyQ7xOlFiVXGZYLdfZatq8JrRG4jRtCpjfDPGnrpqP
                        Pd2o0PQHAgMBAAECggEANRSymI1jJI/vAeJdrxQRZqz020Bten0/zG3fN5Z3eZLe
                        SjHMbybCDSew6OZsAvaQ7jeAb9TTnP29YjUPQpPsUrvyZkpgkVv8FP4yazrwne6+
                        SvjRvLRIeIxOsLo0x3ITBxUArg3WwAnjeLfKtXFi+DTkgoeSyCW/HsLS/jnPPNvm
                        0jTWJFH+2bKm76b1sgShzd20f9FHBYquUGzl/MJJ0Ybyi4TjZXjNt2zJGOOxYFpl
                        PnXzwlnKxNkyRuYiVYF8TCCsCGY4EaCqrgwO+PIquNZ/cRnFsRL6yyKjLkbzCofZ
                        UWNnqgIuEcM1mu6NCdiLM91/eDdBuO1DeyHstdV1OQKBgQC4IhBKukM26gc2BP2F
                        d68J2F8HhgWI/Q6+gmOWhuwalKDBjChnREv3oJ78K+lFqeu+oume7HJX7JAXi6gY
                        pNGnFw1g5JpR/ddGW6lchZqoI9HFlJ2OxtCqn8a9lhzQ2v3o3a3nK/I87ndpLMLC
                        rBB8IehEY2dF1JOoAJO8icjq+QKBgQDlT6bVooAX0fuHTE/nfsoxIcXGItEkiIgx
                        TrACuppqiRymzusNnQloGaRL+gbSOow0o6NFXXua4siz7yoEMjm5xgPeJ7+pcZ3s
                        xWH3mV9ZU461lWDYFuM+5xt6iqllHOb9Rn1kvPgsfypvPwaIgbGDIDmsL8dEz4fp
                        8Nvb50mW/wKBgQCa+OBpZHbpovJKvsx5JpAFYzwn4t6JuyJLqQYUTJ4uiOT7wPDI
                        aSzezyq/5l1AqpClNAwYG7zoz0s+5eWmSCHD1Z0G7aAMXe5vYvoZysCtvufwuPIa
                        lq5MzIjCS7MY/RcyhFC2/b+1FKcft/J7UcHWF9uao2bp2M4lWcb9qaGWUQKBgFuT
                        H5EZQAZDOSui8hYEsEJGtnCV3ue0Do+CWQ/97US2VNbYs03QdL054D7nLmouL2em
                        IcHFv2LvRi91R1Y9qIfj6A+D2CqW0PaJLMJwYX+OuuMRMIebPE0Whga98UAL9sMW
                        r2TXglRixFOA298PzBANgnqc6fs01ZY7NdHv35eJAoGAA0sV0iDdnqvVRDQEpaZ8
                        jqJd5XAO3zWmt+vwbjWjEoC1DIo265nhbvbDiEW48wfYtTvm/bSF5OC3aWXrrL0H
                        3d+DR8xpq3YZhQc7UG+JZWb0xTAF1E4kfbmA9aHveQvkSz0DCpCWGwlt/dOeIh9t
                        qwtE9iMrrF/C9+LB/pijbdA=
                        -----END PRIVATE KEY-----
                        """).build());
    }

    // 메시지 전송 (PHP sendMessage 대체)
    public void sendMessage(NaverWorksType type, String token, String userId, String message) {
        naverWorksCallService.sendMessage(type, token, userId, message);
    }

    // 메시지 전송 (PHP sendMessage 대체)
    public void sendMessages(NaverWorksType type, List<String> userIds, String message) {
        naverWorksCallService.sendMessages(type, userIds, message);
    }
}
