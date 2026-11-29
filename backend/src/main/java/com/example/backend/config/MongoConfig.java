
package com.example.backend.config;

import com.example.backend.model.Usuario;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.MongoDatabaseFactory;
import org.springframework.data.mongodb.MongoTransactionManager;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.index.Index;
import org.springframework.data.mongodb.core.index.PartialIndexFilter;
import org.springframework.data.mongodb.core.query.Criteria;

@Configuration
public class MongoConfig {

    @Bean
    public MongoTransactionManager transactionManager(
            MongoDatabaseFactory databaseFactory) {

        return new MongoTransactionManager(databaseFactory);
    }

    @Bean
    public ApplicationRunner criarIndicesAcademicos(
            MongoTemplate mongoTemplate) {

        return args -> {

            // Número de matrícula único para alunos

            mongoTemplate.indexOps(Usuario.class)
                    .ensureIndex(
                            new Index()
                                    .on(
                                            "numeroMatricula",
                                            Sort.Direction.ASC
                                    )
                                    .named("matricula_aluno_unica")
                                    .unique()
                                    .partial(
                                            PartialIndexFilter.of(
                                                    Criteria.where(
                                                            "numeroMatricula"
                                                    ).type(2)
                                            )
                                    )
                    );

            // Registro único para professores

            mongoTemplate.indexOps(Usuario.class)
                    .ensureIndex(
                            new Index()
                                    .on(
                                            "registro",
                                            Sort.Direction.ASC
                                    )
                                    .named("registro_professor_unico")
                                    .unique()
                                    .partial(
                                            PartialIndexFilter.of(
                                                    Criteria.where(
                                                            "registro"
                                                    ).type(2)
                                            )
                                    )
                    );
        };
    }
}
