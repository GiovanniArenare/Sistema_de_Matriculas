package com.example.backend.service;

import com.example.backend.model.Sequencia;
import com.example.backend.model.Usuario;

import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import java.time.Year;
import java.util.Locale;

@Service
public class IdentificadorAcademicoService {

    private final MongoTemplate mongoTemplate;

    public IdentificadorAcademicoService(
            MongoTemplate mongoTemplate) {

        this.mongoTemplate = mongoTemplate;
    }

    private long proximoNumero(String chave) {

        Query query = new Query(
                Criteria.where("_id").is(chave)
        );

        Update update = new Update()
                .inc("valor", 1);

        FindAndModifyOptions options =
                FindAndModifyOptions.options()
                        .returnNew(true)
                        .upsert(true);

        Sequencia sequencia = mongoTemplate.findAndModify(
                query,
                update,
                options,
                Sequencia.class
        );

        if (sequencia == null) {

            throw new IllegalStateException(
                    "Não foi possível gerar o identificador."
            );
        }

        return sequencia.getValor();
    }

    public String gerarMatriculaAluno() {

        int ano = Year.now().getValue();

        String matricula;

        do {

            long numero = proximoNumero("aluno-" + ano);

            matricula = String.format(
                    Locale.ROOT,
                    "%d%04d",
                    ano,
                    numero
            );

        } while (identificadorExiste(
                "numeroMatricula",
                matricula
        ));

        return matricula;
    }

    public String gerarRegistroProfessor() {

        String registro;

        do {

            long numero = proximoNumero("professor");

            registro = String.format(
                    Locale.ROOT,
                    "PROF%05d",
                    numero
            );

        } while (identificadorExiste(
                "registro",
                registro
        ));

        return registro;
    }

    private boolean identificadorExiste(
            String campo,
            String valor) {

        Query query = new Query(
                Criteria.where(campo).is(valor)
        );

        return mongoTemplate.exists(
                query,
                Usuario.class
        );
    }
}